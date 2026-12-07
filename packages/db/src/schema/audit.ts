import { boolean, index, jsonb, pgTable, smallint, text, uuid } from "drizzle-orm/pg-core";
import { at, baseColumns } from "./columns";
import { contactChangeStatus, contactKind } from "./enums";
import { users } from "./users";

/**
 * Who changed what, and when (CLAUDE.md §13; profile spec P4). Append-only: the app's
 * database role gets INSERT and SELECT only. `before`/`after` are redacted: no full phone
 * numbers, documents or medical notes.
 */
export const auditLogs = pgTable(
    "audit_logs",
    {
        id: uuid().primaryKey().defaultRandom(),
        /** Null for the system (jobs) and after the actor's account is deleted. */
        actorId: uuid().references(() => users.id, { onDelete: "set null" }),
        /** e.g. "request.approve", "unit.issue", "profile.update". */
        action: text().notNull(),
        entityType: text().notNull(),
        entityId: uuid(),
        field: text(),
        before: jsonb(),
        after: jsonb(),
        /** The user went through a confirmation step first. */
        confirmed: boolean().notNull().default(false),
        sessionId: text(),
        at: at().notNull().defaultNow(),
    },
    (t) => [index().on(t.entityType, t.entityId), index().on(t.actorId, t.at)],
);

/** Sign-ins, sign-outs and other account events, filled from Clerk webhooks (staff spec). */
export const authEvents = pgTable(
    "auth_events",
    {
        id: uuid().primaryKey().defaultRandom(),
        userId: uuid().references(() => users.id, { onDelete: "cascade" }),
        /** e.g. "session.created", "session.revoked". */
        type: text().notNull(),
        clerkSessionId: text(),
        ip: text(),
        userAgent: text(),
        city: text(),
        country: text(),
        at: at().notNull().defaultNow(),
    },
    (t) => [index().on(t.userId, t.at)],
);

/** A new email or phone waiting to be verified before it replaces the old one (staff spec). */
export const contactChangeRequests = pgTable(
    "contact_change_requests",
    {
        ...baseColumns,
        userId: uuid()
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        kind: contactKind().notNull(),
        valueEncrypted: text().notNull(),
        valueMasked: text().notNull(),
        status: contactChangeStatus().notNull().default("pending_verification"),
        attempts: smallint().notNull().default(0),
        expiresAt: at().notNull(),
    },
    (t) => [index().on(t.userId)],
);
