import { and, asc, count, desc, eq, gt, inArray, lte, sql } from "drizzle-orm";
import { addDays } from "date-fns";
import { schema } from "@haema/db";
import {
  defaultExpiry,
  type AddInventoryInput,
  type DiscardInventoryInput,
  type InventoryQuery,
  type InventoryUnitDTO,
  type IssueInventoryInput,
  type PaginationMeta,
} from "@haema/shared";
import { db } from "../../lib/db";
import { AppError } from "../../lib/app-error";
import { audit } from "../../lib/audit";
import { announceStock } from "../inventory-ops";
import type { CurrentUser } from "../users";

const { inventoryUnits, bloodBanks } = schema;

function toDTO(u: typeof inventoryUnits.$inferSelect, bankName: string): InventoryUnitDTO {
  return {
    id: u.id,
    bankId: u.bankId,
    bankName,
    bloodGroup: u.bloodGroup,
    component: u.component,
    status: u.status,
    collectedAt: u.collectedAt.toISOString(),
    expiresAt: u.expiresAt.toISOString(),
    reservedForRequestId: u.reservedForRequestId,
    donationId: u.donationId,
  };
}

async function assertBank(bankId: string) {
  const [b] = await db.select({ id: bloodBanks.id }).from(bloodBanks).where(eq(bloodBanks.id, bankId)).limit(1);
  if (!b) throw new AppError(404, "BANK_NOT_FOUND", "Blood bank not found");
}

export async function listUnits(q: InventoryQuery): Promise<{ data: InventoryUnitDTO[]; meta: PaginationMeta }> {
  const expiring = q.expiringWithinDays !== undefined;
  const where = and(
    q.bankId ? eq(inventoryUnits.bankId, q.bankId) : undefined,
    q.bloodGroup ? eq(inventoryUnits.bloodGroup, q.bloodGroup) : undefined,
    q.component ? eq(inventoryUnits.component, q.component) : undefined,
    expiring ? eq(inventoryUnits.status, "available") : q.status ? eq(inventoryUnits.status, q.status) : undefined,
    expiring
      ? and(gt(inventoryUnits.expiresAt, sql`now()`), lte(inventoryUnits.expiresAt, addDays(new Date(), q.expiringWithinDays!)))
      : undefined,
  );
  const [rows, [total]] = await Promise.all([
    db
      .select({ u: inventoryUnits, bankName: bloodBanks.name })
      .from(inventoryUnits)
      .innerJoin(bloodBanks, eq(bloodBanks.id, inventoryUnits.bankId))
      .where(where)
      // Soonest expiry first when looking at stock; newest first otherwise.
      .orderBy(expiring || q.status === "available" ? asc(inventoryUnits.expiresAt) : desc(inventoryUnits.createdAt))
      .limit(q.pageSize)
      .offset((q.page - 1) * q.pageSize),
    db.select({ n: count() }).from(inventoryUnits).where(where),
  ]);
  return { data: rows.map((r) => toDTO(r.u, r.bankName)), meta: { page: q.page, pageSize: q.pageSize, total: total?.n ?? 0 } };
}

export async function addUnits(admin: CurrentUser, input: AddInventoryInput): Promise<{ added: number }> {
  await assertBank(input.bankId);
  const collectedAt = new Date(input.collectedAt);
  if (collectedAt > new Date()) throw new AppError(422, "COLLECTED_IN_FUTURE", "Collection time can't be in the future");
  const expiresAt = defaultExpiry(input.component, collectedAt);
  if (expiresAt <= new Date()) throw new AppError(422, "ALREADY_EXPIRED", "These units would already be expired");

  const rows = await db.transaction(async (tx) => {
    const inserted = await tx
      .insert(inventoryUnits)
      .values(
        Array.from({ length: input.quantity }, () => ({
          bankId: input.bankId,
          bloodGroup: input.bloodGroup,
          component: input.component,
          collectedAt,
          expiresAt,
        })),
      )
      .returning({ id: inventoryUnits.id });
    await audit(tx, {
      actorId: admin.id,
      action: "inventory.add",
      entityType: "blood_bank",
      entityId: input.bankId,
      details: { bloodGroup: input.bloodGroup, component: input.component, quantity: input.quantity },
    });
    return inserted;
  });
  await announceStock([{ bankId: input.bankId, bloodGroup: input.bloodGroup }]);
  return { added: rows.length };
}

/** Issues N units first-expiring-first-out (CLAUDE.md §8). All or nothing. */
export async function issueUnits(admin: CurrentUser, input: IssueInventoryInput): Promise<{ issued: InventoryUnitDTO[] }> {
  await assertBank(input.bankId);
  const issued = await db.transaction(async (tx) => {
    const picked = await tx
      .select({ id: inventoryUnits.id })
      .from(inventoryUnits)
      .where(
        and(
          eq(inventoryUnits.bankId, input.bankId),
          eq(inventoryUnits.bloodGroup, input.bloodGroup),
          eq(inventoryUnits.component, input.component),
          eq(inventoryUnits.status, "available"),
          gt(inventoryUnits.expiresAt, sql`now()`),
        ),
      )
      .orderBy(asc(inventoryUnits.expiresAt))
      .limit(input.quantity)
      // Concurrent issues take different units instead of waiting on the same rows.
      .for("update", { skipLocked: true });
    if (picked.length < input.quantity) {
      throw new AppError(409, "INSUFFICIENT_STOCK", `Only ${picked.length} matching unit(s) available`);
    }
    const updated = await tx
      .update(inventoryUnits)
      .set({ status: "issued", issuedAt: new Date(), updatedAt: new Date() })
      .where(inArray(inventoryUnits.id, picked.map((p) => p.id)))
      .returning();
    await audit(tx, {
      actorId: admin.id,
      action: "inventory.issue",
      entityType: "blood_bank",
      entityId: input.bankId,
      details: { unitIds: updated.map((u) => u.id), bloodGroup: input.bloodGroup, component: input.component },
    });
    return updated;
  });
  await announceStock([{ bankId: input.bankId, bloodGroup: input.bloodGroup }]);
  const [bank] = await db.select({ name: bloodBanks.name }).from(bloodBanks).where(eq(bloodBanks.id, input.bankId));
  return { issued: issued.map((u) => toDTO(u, bank?.name ?? "")) };
}

/** Discards available or expired units (not reserved/issued ones). */
export async function discardUnits(admin: CurrentUser, input: DiscardInventoryInput): Promise<{ discarded: number }> {
  const rows = await db.transaction(async (tx) => {
    const updated = await tx
      .update(inventoryUnits)
      .set({ status: "discarded", discardReason: input.reason, updatedAt: new Date() })
      .where(and(inArray(inventoryUnits.id, input.unitIds), inArray(inventoryUnits.status, ["available", "expired"])))
      .returning({ id: inventoryUnits.id, bankId: inventoryUnits.bankId, bloodGroup: inventoryUnits.bloodGroup });
    if (updated.length !== input.unitIds.length) {
      throw new AppError(409, "UNITS_NOT_DISCARDABLE", "Some units are reserved, issued or already discarded");
    }
    await audit(tx, {
      actorId: admin.id,
      action: "inventory.discard",
      entityType: "inventory_unit",
      entityId: null,
      details: { unitIds: input.unitIds, reason: input.reason },
    });
    return updated;
  });
  await announceStock(rows);
  return { discarded: rows.length };
}
