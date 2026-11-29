import { and, eq, lte, sql } from "drizzle-orm";
import { schema } from "@haema/db";
import type { BloodGroup } from "@haema/shared";
import { db } from "../lib/db";
import { availableCount } from "../services/blood-banks";
import { emitInventoryChanged } from "../sockets/emit";

const HOUR_MS = 60 * 60 * 1000;

/** Marks available units past expiry as expired (CLAUDE.md §8) and announces changed stock. */
export async function sweepExpiredUnits(): Promise<number> {
  const expired = await db
    .update(schema.inventoryUnits)
    .set({ status: "expired", updatedAt: new Date() })
    .where(and(eq(schema.inventoryUnits.status, "available"), lte(schema.inventoryUnits.expiresAt, sql`now()`)))
    .returning({ bankId: schema.inventoryUnits.bankId, bloodGroup: schema.inventoryUnits.bloodGroup });

  // One event per affected bank + group, sent after the update has committed.
  const affected = new Map<string, { bankId: string; bloodGroup: BloodGroup }>();
  for (const u of expired) affected.set(`${u.bankId}:${u.bloodGroup}`, u);
  for (const { bankId, bloodGroup } of affected.values()) {
    emitInventoryChanged({ bankId, bloodGroup, available: await availableCount(bankId, bloodGroup) });
  }
  return expired.length;
}

/** Runs once at startup, then hourly. Returns a stop function. */
export function startExpirySweep(): () => void {
  const run = async () => {
    try {
      const n = await sweepExpiredUnits();
      if (n > 0) console.log(`expiry-sweep: marked ${n} unit(s) expired`);
    } catch (err) {
      console.error("expiry-sweep failed:", err instanceof Error ? err.message : "unknown");
    }
  };
  void run();
  const timer = setInterval(() => void run(), HOUR_MS);
  timer.unref();
  return () => clearInterval(timer);
}
