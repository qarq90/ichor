import { and, asc, count, eq, exists, gt, inArray, min, sql } from "drizzle-orm";
import { schema } from "@haema/db";
import {
  emptyStock,
  emptyStockByComponent,
  type BloodBankDTO,
  type BloodBankDetailDTO,
  type BloodBankSearch,
  type BloodGroup,
  type PaginationMeta,
} from "@haema/shared";
import { db } from "../lib/db";
import { AppError } from "../lib/app-error";
import { distanceKmSql } from "../lib/geo";

const { bloodBanks, inventoryUnits } = schema;
type BankRow = typeof bloodBanks.$inferSelect;

/** Available = status available AND not past expiry, so stock is right even between sweeps. */
const isAvailableUnit = () =>
  and(eq(inventoryUnits.status, "available"), gt(inventoryUnits.expiresAt, sql`now()`));

// Banks are public facilities, so 0.1 km precision is fine (people get whole km only).
const bankKm = (km: number | null) => (km === null ? null : Math.round(km * 10) / 10);

function toDTO(row: BankRow, distance: number | null, stock: BloodBankDTO["stock"]): BloodBankDTO {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    city: row.city,
    phone: row.phone,
    openingHours: row.openingHours,
    latitude: row.latitude,
    longitude: row.longitude,
    distanceKm: bankKm(distance),
    stock,
    totalAvailable: Object.values(stock).reduce((a, b) => a + b, 0),
  };
}

async function stockFor(bankIds: string[]): Promise<Map<string, BloodBankDTO["stock"]>> {
  const map = new Map(bankIds.map((id) => [id, emptyStock()]));
  if (bankIds.length === 0) return map;
  const rows = await db
    .select({ bankId: inventoryUnits.bankId, bloodGroup: inventoryUnits.bloodGroup, n: count() })
    .from(inventoryUnits)
    .where(and(inArray(inventoryUnits.bankId, bankIds), isAvailableUnit()))
    .groupBy(inventoryUnits.bankId, inventoryUnits.bloodGroup);
  for (const r of rows) map.get(r.bankId)![r.bloodGroup] = r.n;
  return map;
}

export async function searchBloodBanks(
  q: BloodBankSearch,
): Promise<{ data: BloodBankDTO[]; meta: PaginationMeta }> {
  const point = q.lat !== undefined && q.lng !== undefined ? { latitude: q.lat, longitude: q.lng } : null;
  const distance = point
    ? distanceKmSql(bloodBanks.latitude, bloodBanks.longitude, point)
    : sql<number | null>`null::double precision`;

  const where = and(
    q.city ? sql`lower(${bloodBanks.city}) = lower(${q.city})` : undefined,
    q.bloodGroup
      ? exists(
          db
            .select({ one: sql`1` })
            .from(inventoryUnits)
            .where(
              and(eq(inventoryUnits.bankId, bloodBanks.id), eq(inventoryUnits.bloodGroup, q.bloodGroup), isAvailableUnit()),
            ),
        )
      : undefined,
  );

  const [rows, [total]] = await Promise.all([
    db
      .select({ bank: bloodBanks, distance })
      .from(bloodBanks)
      .where(where)
      .orderBy(sql`${distance} asc nulls last`, asc(bloodBanks.name))
      .limit(q.pageSize)
      .offset((q.page - 1) * q.pageSize),
    db.select({ n: count() }).from(bloodBanks).where(where),
  ]);

  const stock = await stockFor(rows.map((r) => r.bank.id));
  return {
    data: rows.map((r) => toDTO(r.bank, r.distance === null ? null : Number(r.distance), stock.get(r.bank.id)!)),
    meta: { page: q.page, pageSize: q.pageSize, total: total?.n ?? 0 },
  };
}

export async function getBloodBank(id: string): Promise<BloodBankDetailDTO> {
  const [row] = await db.select().from(bloodBanks).where(eq(bloodBanks.id, id)).limit(1);
  if (!row) throw new AppError(404, "BANK_NOT_FOUND", "Blood bank not found");

  const rows = await db
    .select({
      bloodGroup: inventoryUnits.bloodGroup,
      component: inventoryUnits.component,
      n: count(),
      nextExpiry: min(inventoryUnits.expiresAt),
    })
    .from(inventoryUnits)
    .where(and(eq(inventoryUnits.bankId, id), isAvailableUnit()))
    .groupBy(inventoryUnits.bloodGroup, inventoryUnits.component);

  const stock = emptyStock();
  const stockByComponent = emptyStockByComponent();
  const nextExpiry: BloodBankDetailDTO["nextExpiry"] = {};
  for (const r of rows) {
    stock[r.bloodGroup] += r.n;
    stockByComponent[r.component][r.bloodGroup] = r.n;
    const iso = r.nextExpiry ? new Date(r.nextExpiry).toISOString() : undefined;
    if (iso && (!nextExpiry[r.bloodGroup] || iso < nextExpiry[r.bloodGroup]!)) nextExpiry[r.bloodGroup] = iso;
  }
  return { ...toDTO(row, null, stock), stockByComponent, nextExpiry };
}

export async function bankExists(id: string): Promise<boolean> {
  const [row] = await db.select({ id: bloodBanks.id }).from(bloodBanks).where(eq(bloodBanks.id, id)).limit(1);
  return !!row;
}

/** Current available count for one bank + group, for inventory:changed payloads. */
export async function availableCount(bankId: string, bloodGroup: BloodGroup): Promise<number> {
  const [r] = await db
    .select({ n: count() })
    .from(inventoryUnits)
    .where(and(eq(inventoryUnits.bankId, bankId), eq(inventoryUnits.bloodGroup, bloodGroup), isAvailableUnit()));
  return r?.n ?? 0;
}
