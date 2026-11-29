import { and, count, eq, gt, inArray, lte, sql } from "drizzle-orm";
import { addDays } from "date-fns";
import { schema } from "@haema/db";
import {
  BLOOD_GROUPS,
  EXPIRING_SOON_DAYS,
  OPEN_REQUEST_STATUSES,
  emptyStock,
  stockLevel,
  type DashboardDTO,
} from "@haema/shared";
import { db } from "../../lib/db";
import { listAppointments } from "./appointments";

const { inventoryUnits, bloodRequests } = schema;

export async function getDashboard(bankId: string | undefined): Promise<DashboardDTO> {
  const bank = bankId ? eq(inventoryUnits.bankId, bankId) : undefined;
  const live = and(bank, eq(inventoryUnits.status, "available"), gt(inventoryUnits.expiresAt, sql`now()`));

  const [stockRows, expiringRows, requestRows, appts] = await Promise.all([
    db.select({ g: inventoryUnits.bloodGroup, n: count() }).from(inventoryUnits).where(live).groupBy(inventoryUnits.bloodGroup),
    db
      .select({ g: inventoryUnits.bloodGroup, n: count() })
      .from(inventoryUnits)
      .where(and(live, lte(inventoryUnits.expiresAt, addDays(new Date(), EXPIRING_SOON_DAYS))))
      .groupBy(inventoryUnits.bloodGroup),
    // Requests aren't tied to a bank, so these counts are always system-wide.
    db
      .select({ status: bloodRequests.status, urgency: bloodRequests.urgency, n: count() })
      .from(bloodRequests)
      .where(inArray(bloodRequests.status, [...OPEN_REQUEST_STATUSES]))
      .groupBy(bloodRequests.status, bloodRequests.urgency),
    listAppointments({ bankId, page: 1, pageSize: 100 }),
  ]);

  const stock = emptyStock();
  for (const r of stockRows) stock[r.g] = r.n;
  const expiring = emptyStock();
  for (const r of expiringRows) expiring[r.g] = r.n;

  const openRequests = { pending: 0, approved: 0, critical: 0, urgent: 0 };
  for (const r of requestRows) {
    if (r.status === "pending") openRequests.pending += r.n;
    if (r.status === "approved") openRequests.approved += r.n;
    if (r.urgency === "critical") openRequests.critical += r.n;
    if (r.urgency === "urgent") openRequests.urgent += r.n;
  }

  return {
    bankId: bankId ?? null,
    stock,
    totalAvailable: Object.values(stock).reduce((a, b) => a + b, 0),
    lowStockGroups: BLOOD_GROUPS.filter((g) => stockLevel(stock[g]) !== "ok"),
    expiringSoon: { total: Object.values(expiring).reduce((a, b) => a + b, 0), byGroup: expiring },
    openRequests,
    todaysAppointments: appts.data,
  };
}
