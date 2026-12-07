import { index, jsonb, pgTable, uuid } from "drizzle-orm/pg-core";
import { at } from "./columns";
import { notificationKind } from "./enums";
import { users } from "./users";

/**
 * The Inbox. Important socket events are saved here too, so people who were offline see
 * them later (CLAUDE.md §10). `data` holds only what the Inbox shows: ids, an area, a
 * rounded distance; never a patient, a requester or a phone number.
 */
export const notifications = pgTable(
    "notifications",
    {
        id: uuid().primaryKey().defaultRandom(),
        userId: uuid()
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        kind: notificationKind().notNull(),
        data: jsonb().$type<Record<string, unknown>>().notNull(),
        readAt: at(),
        archivedAt: at(),
        createdAt: at().notNull().defaultNow(),
    },
    (t) => [index().on(t.userId, t.readAt), index().on(t.userId, t.createdAt)],
);
