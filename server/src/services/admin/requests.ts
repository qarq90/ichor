import { and, asc, count, desc, eq, gt, inArray, sql } from "drizzle-orm";
import { schema } from "@haema/db";
import {
  compatibleDonorsForComponent,
  type AdminRequestDTO,
  type AdminRequestDetailDTO,
  type AdminRequestQuery,
  type PaginationMeta,
  type ReserveUnitsInput,
  type ReservedUnitDTO,
  type ReviewRequestInput,
} from "@haema/shared";
import { db } from "../../lib/db";
import { AppError } from "../../lib/app-error";
import { audit } from "../../lib/audit";
import { announceStock, releaseReservations } from "../inventory-ops";
import { listOfferedResponses, toOwnerDTO } from "../requests";
import { notifyRequestUpdated } from "../notifications";
import { emitRequestUpdated } from "../../sockets/emit";
import type { CurrentUser } from "../users";

const { bloodRequests, requestResponses, inventoryUnits, bloodBanks, users } = schema;
type RequestRow = typeof bloodRequests.$inferSelect;

async function reservedUnitsFor(requestIds: string[]): Promise<Map<string, ReservedUnitDTO[]>> {
  const map = new Map<string, ReservedUnitDTO[]>(requestIds.map((id) => [id, []]));
  if (requestIds.length === 0) return map;
  const rows = await db
    .select({ u: inventoryUnits, bankName: bloodBanks.name })
    .from(inventoryUnits)
    .innerJoin(bloodBanks, eq(bloodBanks.id, inventoryUnits.bankId))
    .where(inArray(inventoryUnits.reservedForRequestId, requestIds))
    .orderBy(asc(inventoryUnits.expiresAt));
  for (const { u, bankName } of rows) {
    map.get(u.reservedForRequestId!)?.push({
      id: u.id,
      bankId: u.bankId,
      bankName,
      bloodGroup: u.bloodGroup,
      component: u.component,
      expiresAt: u.expiresAt.toISOString(),
      status: u.status,
    });
  }
  return map;
}

async function offeredCounts(ids: string[]): Promise<Map<string, number>> {
  if (ids.length === 0) return new Map();
  const rows = await db
    .select({ id: requestResponses.requestId, n: count() })
    .from(requestResponses)
    .where(and(inArray(requestResponses.requestId, ids), eq(requestResponses.status, "offered")))
    .groupBy(requestResponses.requestId);
  return new Map(rows.map((r) => [r.id, r.n]));
}

function toAdminDTO(
  row: RequestRow,
  requester: { id: string; firstName: string | null; email: string | null },
  responseCount: number,
  reserved: ReservedUnitDTO[],
): AdminRequestDTO {
  return {
    ...toOwnerDTO(row, responseCount),
    requester,
    reviewedAt: row.reviewedAt?.toISOString() ?? null,
    rejectionReason: row.rejectionReason,
    reservedUnits: reserved,
  };
}

export async function listRequests(q: AdminRequestQuery): Promise<{ data: AdminRequestDTO[]; meta: PaginationMeta }> {
  const where = and(
    q.status ? eq(bloodRequests.status, q.status) : undefined,
    q.urgency ? eq(bloodRequests.urgency, q.urgency) : undefined,
  );
  const urgencyRank = sql`case ${bloodRequests.urgency} when 'critical' then 0 when 'urgent' then 1 else 2 end`;
  const [rows, [total]] = await Promise.all([
    db
      .select({ r: bloodRequests, requesterFirstName: users.firstName, requesterEmail: users.email })
      .from(bloodRequests)
      .innerJoin(users, eq(users.id, bloodRequests.requesterId))
      .where(where)
      .orderBy(urgencyRank, desc(bloodRequests.createdAt))
      .limit(q.pageSize)
      .offset((q.page - 1) * q.pageSize),
    db.select({ n: count() }).from(bloodRequests).where(where),
  ]);
  const ids = rows.map((r) => r.r.id);
  const [reserved, offered] = await Promise.all([reservedUnitsFor(ids), offeredCounts(ids)]);
  return {
    data: rows.map((r) =>
      toAdminDTO(
        r.r,
        { id: r.r.requesterId, firstName: r.requesterFirstName, email: r.requesterEmail },
        offered.get(r.r.id) ?? 0,
        reserved.get(r.r.id) ?? [],
      ),
    ),
    meta: { page: q.page, pageSize: q.pageSize, total: total?.n ?? 0 },
  };
}

async function findRequest(id: string) {
  const [row] = await db
    .select({ r: bloodRequests, firstName: users.firstName, email: users.email })
    .from(bloodRequests)
    .innerJoin(users, eq(users.id, bloodRequests.requesterId))
    .where(eq(bloodRequests.id, id))
    .limit(1);
  if (!row) throw new AppError(404, "REQUEST_NOT_FOUND", "Request not found");
  return row;
}

export async function getRequest(id: string): Promise<AdminRequestDetailDTO> {
  const { r, firstName, email } = await findRequest(id);
  const [responses, reserved] = await Promise.all([listOfferedResponses(r), reservedUnitsFor([id])]);

  // Admins contact donors after confirming a request (CLAUDE.md §13), so they get donor emails.
  const donorRows = await db
    .select({ responseId: requestResponses.id, donorId: requestResponses.donorId, email: users.email })
    .from(requestResponses)
    .innerJoin(users, eq(users.id, requestResponses.donorId))
    .where(eq(requestResponses.requestId, id));
  const byResponse = new Map(donorRows.map((d) => [d.responseId, d]));

  const groups = compatibleDonorsForComponent(r.bloodGroup, r.component);
  const stock = await db
    .select({ bankId: bloodBanks.id, bankName: bloodBanks.name, available: count(inventoryUnits.id) })
    .from(bloodBanks)
    .leftJoin(
      inventoryUnits,
      and(
        eq(inventoryUnits.bankId, bloodBanks.id),
        eq(inventoryUnits.component, r.component),
        inArray(inventoryUnits.bloodGroup, groups),
        eq(inventoryUnits.status, "available"),
        gt(inventoryUnits.expiresAt, sql`now()`),
      ),
    )
    .groupBy(bloodBanks.id, bloodBanks.name)
    .orderBy(desc(count(inventoryUnits.id)));

  return {
    ...toAdminDTO(r, { id: r.requesterId, firstName, email }, responses.length, reserved.get(id) ?? []),
    responses: responses.map((resp) => ({
      ...resp,
      donorUserId: byResponse.get(resp.id)?.donorId ?? "",
      donorEmail: byResponse.get(resp.id)?.email ?? null,
    })),
    matchingStock: stock,
  };
}

export async function reviewRequest(admin: CurrentUser, id: string, input: ReviewRequestInput): Promise<AdminRequestDetailDTO> {
  const { r } = await findRequest(id);
  if (input.decision === "approve") {
    if (r.status !== "pending") throw new AppError(409, "REQUEST_NOT_PENDING", `A ${r.status} request can't be approved`);
    // Approving means the requisition was checked, so there must be one.
    if (!r.documentKey) throw new AppError(409, "DOCUMENT_REQUIRED", "Check the requisition before approving; none is attached");
  } else if (r.status !== "pending" && r.status !== "approved") {
    throw new AppError(409, "REQUEST_NOT_OPEN", `A ${r.status} request can't be rejected`);
  }

  const status = input.decision === "approve" ? "approved" : "rejected";
  const { updated, released } = await db.transaction(async (tx) => {
    const [u] = await tx
      .update(bloodRequests)
      .set({
        status,
        reviewedBy: admin.id,
        reviewedAt: new Date(),
        rejectionReason: input.decision === "reject" ? input.reason : null,
        updatedAt: new Date(),
      })
      // Guard against the requester cancelling at the same moment.
      .where(and(eq(bloodRequests.id, id), eq(bloodRequests.status, r.status)))
      .returning();
    if (!u) throw new AppError(409, "REQUEST_CHANGED", "This request changed; refresh and try again");
    const rel = input.decision === "reject" ? await releaseReservations(tx, id) : [];
    await audit(tx, {
      actorId: admin.id,
      action: input.decision === "approve" ? "request.approve" : "request.reject",
      entityType: "blood_request",
      entityId: id,
      details: { from: r.status, releasedUnits: rel.length },
    });
    return { updated: u, released: rel };
  });

  emitRequestUpdated(updated, { id, status: updated.status });
  await announceStock(released);
  await notifyRequestUpdated(updated, input.decision === "reject" ? input.reason : null).catch(() => undefined);
  return getRequest(id);
}

/** Sets aside N compatible units at one bank for an approved request, exact group first, then FEFO. */
export async function reserveUnits(admin: CurrentUser, id: string, input: ReserveUnitsInput): Promise<AdminRequestDetailDTO> {
  const { r } = await findRequest(id);
  if (r.status !== "approved") throw new AppError(409, "REQUEST_NOT_APPROVED", "Approve the request before reserving units");

  const groups = compatibleDonorsForComponent(r.bloodGroup, r.component);
  await db.transaction(async (tx) => {
    const [{ n: already } = { n: 0 }] = await tx
      .select({ n: count() })
      .from(inventoryUnits)
      .where(and(eq(inventoryUnits.reservedForRequestId, id), eq(inventoryUnits.status, "reserved")));
    if (already + input.quantity > r.unitsNeeded) {
      throw new AppError(422, "TOO_MANY_UNITS", `This request needs ${r.unitsNeeded}; ${already} already reserved`);
    }
    const picked = await tx
      .select({ id: inventoryUnits.id })
      .from(inventoryUnits)
      .where(
        and(
          eq(inventoryUnits.bankId, input.bankId),
          eq(inventoryUnits.component, r.component),
          inArray(inventoryUnits.bloodGroup, groups),
          eq(inventoryUnits.status, "available"),
          gt(inventoryUnits.expiresAt, sql`now()`),
        ),
      )
      // Use the patient's own group before universal donors (keeps O- for those who need it).
      .orderBy(sql`case when ${inventoryUnits.bloodGroup} = ${r.bloodGroup} then 0 else 1 end`, asc(inventoryUnits.expiresAt))
      .limit(input.quantity)
      .for("update", { skipLocked: true });
    if (picked.length < input.quantity) {
      throw new AppError(409, "INSUFFICIENT_STOCK", `Only ${picked.length} compatible unit(s) available at this bank`);
    }
    const reserved = await tx
      .update(inventoryUnits)
      .set({ status: "reserved", reservedForRequestId: id, updatedAt: new Date() })
      .where(inArray(inventoryUnits.id, picked.map((p) => p.id)))
      .returning({ id: inventoryUnits.id, bankId: inventoryUnits.bankId, bloodGroup: inventoryUnits.bloodGroup });
    await audit(tx, {
      actorId: admin.id,
      action: "request.reserve",
      entityType: "blood_request",
      entityId: id,
      details: { bankId: input.bankId, unitIds: reserved.map((u) => u.id) },
    });
    return reserved;
  }).then(announceStock);

  emitRequestUpdated(r, { id, status: r.status });
  return getRequest(id);
}

export async function releaseRequestUnits(admin: CurrentUser, id: string): Promise<AdminRequestDetailDTO> {
  await findRequest(id);
  const released = await db.transaction(async (tx) => {
    const rel = await releaseReservations(tx, id);
    await audit(tx, { actorId: admin.id, action: "request.release", entityType: "blood_request", entityId: id, details: { units: rel.length } });
    return rel;
  });
  await announceStock(released);
  return getRequest(id);
}

/** Issues every reserved unit and marks the request fulfilled. Needs the full quantity reserved. */
export async function fulfilRequest(admin: CurrentUser, id: string): Promise<AdminRequestDetailDTO> {
  const { r } = await findRequest(id);
  if (r.status !== "approved") throw new AppError(409, "REQUEST_NOT_APPROVED", "Only approved requests can be fulfilled");

  const { updated, issued } = await db.transaction(async (tx) => {
    const units = await tx
      .select({ id: inventoryUnits.id, expiresAt: inventoryUnits.expiresAt })
      .from(inventoryUnits)
      .where(and(eq(inventoryUnits.reservedForRequestId, id), eq(inventoryUnits.status, "reserved")))
      .for("update");
    if (units.length < r.unitsNeeded) {
      throw new AppError(409, "NOT_ENOUGH_RESERVED", `Reserve ${r.unitsNeeded - units.length} more unit(s) first`);
    }
    if (units.some((u) => u.expiresAt <= new Date())) {
      throw new AppError(409, "RESERVED_UNIT_EXPIRED", "A reserved unit has expired; release it and reserve another");
    }
    const iss = await tx
      .update(inventoryUnits)
      .set({ status: "issued", issuedAt: new Date(), updatedAt: new Date() })
      .where(inArray(inventoryUnits.id, units.map((u) => u.id)))
      .returning({ id: inventoryUnits.id, bankId: inventoryUnits.bankId, bloodGroup: inventoryUnits.bloodGroup });
    const [u] = await tx
      .update(bloodRequests)
      .set({ status: "fulfilled", updatedAt: new Date() })
      .where(and(eq(bloodRequests.id, id), eq(bloodRequests.status, "approved")))
      .returning();
    if (!u) throw new AppError(409, "REQUEST_CHANGED", "This request changed; refresh and try again");
    await audit(tx, {
      actorId: admin.id,
      action: "request.fulfil",
      entityType: "blood_request",
      entityId: id,
      details: { unitIds: iss.map((x) => x.id) },
    });
    return { updated: u, issued: iss };
  });

  emitRequestUpdated(updated, { id, status: updated.status });
  // Issued units aren't available stock, but the reserved count shown to admins changed.
  await announceStock(issued);
  await notifyRequestUpdated(updated, null).catch(() => undefined);
  return getRequest(id);
}
