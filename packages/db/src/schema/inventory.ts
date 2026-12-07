import { index, pgTable, smallint, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { bloodBanks } from "./banks";
import { at, baseColumns } from "./columns";
import { donations } from "./donations";
import { bloodGroup, component, unitEventType, unitStatus } from "./enums";
import { bloodRequests } from "./requests";
import { users } from "./users";

/**
 * One bag of blood or one component, tracked on its own rather than as a count.
 * Issue first-expiring, first-out (CLAUDE.md §8); a job marks past-expiry units expired.
 */
export const inventoryUnits = pgTable(
    "inventory_units",
    {
        ...baseColumns,
        bankId: uuid()
            .notNull()
            .references(() => bloodBanks.id, { onDelete: "restrict" }),
        /** Null for units that came from outside Haema, e.g. another bank. */
        donationId: uuid().references(() => donations.id, { onDelete: "set null" }),
        /** The code on the bag's label; unique within a bank. */
        unitCode: text().notNull(),
        bloodGroup: bloodGroup().notNull(),
        component: component().notNull(),
        volumeMl: smallint().notNull(),
        collectedAt: at().notNull(),
        /** collectedAt + the component's shelf life, unless the bank sets otherwise. */
        expiresAt: at().notNull(),
        status: unitStatus().notNull().default("available"),
        /** The request the unit is reserved for or was issued to. */
        requestId: uuid().references(() => bloodRequests.id, { onDelete: "set null" }),
        issuedAt: at(),
        discardReason: text(),
    },
    (t) => [
        uniqueIndex().on(t.bankId, t.unitCode),
        index().on(t.bankId, t.bloodGroup, t.status, t.expiresAt),
        index().on(t.donationId),
        index().on(t.requestId),
    ],
);

/**
 * Everything that happened to a unit, in order. It's the inventory audit trail, and what
 * Drop Trace shows the donor ("your donation was used at City Hospital"), never the patient.
 */
export const unitEvents = pgTable(
    "unit_events",
    {
        id: uuid().primaryKey().defaultRandom(),
        unitId: uuid()
            .notNull()
            .references(() => inventoryUnits.id, { onDelete: "cascade" }),
        type: unitEventType().notNull(),
        /** Where it happened; for a transfer, the bank it went to. */
        bankId: uuid().references(() => bloodBanks.id, { onDelete: "set null" }),
        /** For an issue: the hospital the unit went to, as shown to the donor. */
        facilityName: text(),
        actorId: uuid().references(() => users.id, { onDelete: "set null" }),
        note: text(),
        at: at().notNull().defaultNow(),
    },
    (t) => [index().on(t.unitId, t.at)],
);
