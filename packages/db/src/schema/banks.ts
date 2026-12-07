import { boolean, index, jsonb, pgTable, smallint, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { at, baseColumns, latitude, longitude } from "./columns";
import { bankRole } from "./enums";
import { users } from "./users";

/** Opening hours by weekday, e.g. { mon: [{ from: "09:00", to: "17:00" }] }; missing = closed. */
export type OpeningHours = Partial<
    Record<"mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun", { from: string; to: string }[]>
>;

/** A blood bank. Each one is a Clerk organisation; its staff are its members. */
export const bloodBanks = pgTable(
    "blood_banks",
    {
        ...baseColumns,
        clerkOrgId: text().notNull(),
        name: text().notNull(),
        /** The licence number issued by the state drug control authority. */
        licenseNumber: text().notNull(),
        phone: text(),
        email: text(),
        address: text().notNull(),
        city: text().notNull(),
        lat: latitude().notNull(),
        lng: longitude().notNull(),
        openingHours: jsonb().$type<OpeningHours>(),
        /** Below this many available units of a group, the dashboard flags low stock. */
        lowStockThreshold: smallint().notNull().default(5),
        /** A super admin checks the licence before the bank appears to users. */
        verifiedAt: at(),
        isActive: boolean().notNull().default(true),
    },
    (t) => [uniqueIndex().on(t.clerkOrgId), uniqueIndex().on(t.licenseNumber), index().on(t.city)],
);

/**
 * Who works at which bank. Clerk organisations are the source of truth; this copy lets the
 * server check access and join tables without calling Clerk on every request.
 */
export const bankMembers = pgTable(
    "bank_members",
    {
        ...baseColumns,
        bankId: uuid()
            .notNull()
            .references(() => bloodBanks.id, { onDelete: "cascade" }),
        userId: uuid()
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        role: bankRole().notNull().default("staff"),
    },
    (t) => [uniqueIndex().on(t.bankId, t.userId), index().on(t.userId)],
);
