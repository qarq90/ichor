import { index, pgTable, smallint, text, uuid } from "drizzle-orm/pg-core";
import { bloodBanks } from "./banks";
import { at, baseColumns, latitude, longitude } from "./columns";
import { campStatus } from "./enums";
import { users } from "./users";

/** A donation camp: a bank (often with a college or NGO) collects blood away from its base. */
export const camps = pgTable(
    "camps",
    {
        ...baseColumns,
        /** The bank that collects and stores the blood. */
        bankId: uuid()
            .notNull()
            .references(() => bloodBanks.id, { onDelete: "restrict" }),
        /** The college, NGO or company hosting it, if not the bank itself. */
        organizerName: text(),
        title: text().notNull(),
        description: text(),
        venue: text().notNull(),
        address: text().notNull(),
        city: text().notNull(),
        lat: latitude().notNull(),
        lng: longitude().notNull(),
        startsAt: at().notNull(),
        endsAt: at().notNull(),
        /** Banner image, a public file (not a medical document). */
        bannerKey: text(),
        status: campStatus().notNull().default("draft"),
        createdById: uuid().references(() => users.id, { onDelete: "set null" }),
    },
    (t) => [index().on(t.city, t.startsAt), index().on(t.bankId)],
);

/** A bookable time slot at a camp, with its own capacity. */
export const campSlots = pgTable(
    "camp_slots",
    {
        ...baseColumns,
        campId: uuid()
            .notNull()
            .references(() => camps.id, { onDelete: "cascade" }),
        startsAt: at().notNull(),
        endsAt: at().notNull(),
        capacity: smallint().notNull(),
    },
    (t) => [index().on(t.campId, t.startsAt)],
);
