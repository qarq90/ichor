import { boolean, index, pgTable, smallint, text, uuid } from "drizzle-orm/pg-core";
import { appointments } from "./appointments";
import { bloodBanks } from "./banks";
import { camps } from "./camps";
import { at, baseColumns } from "./columns";
import { bloodGroup } from "./enums";
import { users } from "./users";

/**
 * A donation a blood bank recorded. Recording one is a single transaction: this row, its
 * inventory units, and the donor's last donation date (CLAUDE.md §6).
 * It's a medical record, so it stays when the donor deletes their account; only the link
 * to them is cleared.
 */
export const donations = pgTable(
    "donations",
    {
        ...baseColumns,
        donorId: uuid().references(() => users.id, { onDelete: "set null" }),
        bankId: uuid()
            .notNull()
            .references(() => bloodBanks.id, { onDelete: "restrict" }),
        campId: uuid().references(() => camps.id, { onDelete: "set null" }),
        appointmentId: uuid().references(() => appointments.id, { onDelete: "set null" }),
        donatedAt: at().notNull(),
        /** The group the bank's test found, which may differ from the donor's profile. */
        bloodGroup: bloodGroup().notNull(),
        volumeMl: smallint().notNull(),
        /** Haemoglobin, blood pressure and the questionnaire were all fine. */
        screeningPassed: boolean().notNull(),
        notes: text(),
        recordedById: uuid()
            .notNull()
            .references(() => users.id, { onDelete: "restrict" }),
    },
    (t) => [index().on(t.donorId, t.donatedAt), index().on(t.bankId, t.donatedAt)],
);
