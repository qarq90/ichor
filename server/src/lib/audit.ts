import { schema } from "@haema/db";
import type { AuditAction } from "@haema/shared";
import { db } from "./db";
import type { Tx } from "../services/inventory-ops";

/**
 * Records an admin action (CLAUDE.md §13). Pass the transaction so the entry commits
 * or rolls back with the change it describes. Details: IDs and counts only.
 */
export async function audit(
  tx: Tx | typeof db,
  entry: { actorId: string; action: AuditAction; entityType: string; entityId: string | null; details?: Record<string, unknown> },
): Promise<void> {
  await tx.insert(schema.auditLogs).values({
    actorId: entry.actorId,
    action: entry.action,
    entityType: entry.entityType,
    entityId: entry.entityId,
    details: entry.details ?? null,
  });
}
