import { date, index, pgTable, primaryKey, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { bloodBanks } from "./banks";
import { at, baseColumns } from "./columns";
import { bloodGroupStatus } from "./enums";
import { users } from "./users";

/**
 * Rare blood types beyond ABO/Rh, such as Bombay (hh). They're rows rather than an enum
 * because the list grows as banks add types, and each has its own explanation.
 */
export const rareBloodTypes = pgTable(
    "rare_blood_types",
    {
        ...baseColumns,
        /** e.g. "bombay_hh". */
        code: text().notNull(),
        name: text().notNull(),
        description: text().notNull(),
        /** How common it is, in words, e.g. "About 1 in 10,000 people in India". */
        frequency: text(),
    },
    (t) => [uniqueIndex().on(t.code)],
);

/** A donor in the Rare Blood Network. They get priority alerts for their type. */
export const rareDonors = pgTable(
    "rare_donors",
    {
        userId: uuid()
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        rareTypeId: uuid()
            .notNull()
            .references(() => rareBloodTypes.id, { onDelete: "restrict" }),
        status: bloodGroupStatus().notNull().default("self_reported"),
        confirmedByBankId: uuid().references(() => bloodBanks.id, { onDelete: "set null" }),
        confirmedAt: at(),
        /** "Take a break": no alerts until this date. */
        pausedUntil: date({ mode: "string" }),
        joinedAt: at().notNull().defaultNow(),
    },
    (t) => [primaryKey({ columns: [t.userId, t.rareTypeId] }), index().on(t.rareTypeId)],
);
