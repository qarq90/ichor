import { index, jsonb, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { id, timestamps } from "./_common";
import { users } from "./users";

// Who did what to which record (CLAUDE.md §13). IDs and small facts only: no documents,
// phone numbers or medical details in `details`.
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: id(),
    actorId: uuid().references(() => users.id, { onDelete: "set null" }),
    action: text().notNull(),
    entityType: text().notNull(),
    entityId: uuid(),
    details: jsonb().$type<Record<string, unknown>>(),
    ...timestamps,
  },
  (t) => [index().on(t.entityType, t.entityId), index().on(t.actorId, t.createdAt)],
);
