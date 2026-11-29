import { and, eq } from "drizzle-orm";
import { schema } from "@haema/db";
import type { BloodGroup } from "@haema/shared";
import { db } from "../lib/db";
import { availableCount } from "./blood-banks";
import { emitInventoryChanged } from "../sockets/emit";

const { inventoryUnits } = schema;

/** Drizzle transaction handle (same API as db for the queries used here). */
export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export type StockKey = { bankId: string; bloodGroup: BloodGroup };

/** De-duplicates (bank, group) pairs touched by a write. */
export function stockKeys(rows: StockKey[]): StockKey[] {
  const map = new Map<string, StockKey>();
  for (const r of rows) map.set(`${r.bankId}:${r.bloodGroup}`, { bankId: r.bankId, bloodGroup: r.bloodGroup });
  return [...map.values()];
}

/** Sends inventory:changed for each pair. Call only after the transaction has committed. */
export async function announceStock(keys: StockKey[]): Promise<void> {
  for (const { bankId, bloodGroup } of stockKeys(keys)) {
    emitInventoryChanged({ bankId, bloodGroup, available: await availableCount(bankId, bloodGroup) });
  }
}

/** Returns a request's reserved units to stock. Runs inside the caller's transaction. */
export async function releaseReservations(tx: Tx, requestId: string): Promise<StockKey[]> {
  return tx
    .update(inventoryUnits)
    .set({ status: "available", reservedForRequestId: null, updatedAt: new Date() })
    .where(and(eq(inventoryUnits.reservedForRequestId, requestId), eq(inventoryUnits.status, "reserved")))
    .returning({ bankId: inventoryUnits.bankId, bloodGroup: inventoryUnits.bloodGroup });
}
