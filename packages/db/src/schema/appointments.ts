import { index, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { bloodBanks } from "./banks";
import { campSlots, camps } from "./camps";
import { at, baseColumns } from "./columns";
import { appointmentStatus } from "./enums";
import { users } from "./users";

/** A donor's booking to give blood, at a bank or in a camp's slot. */
export const appointments = pgTable(
    "appointments",
    {
        ...baseColumns,
        donorId: uuid()
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        bankId: uuid()
            .notNull()
            .references(() => bloodBanks.id, { onDelete: "restrict" }),
        campId: uuid().references(() => camps.id, { onDelete: "set null" }),
        campSlotId: uuid().references(() => campSlots.id, { onDelete: "set null" }),
        startsAt: at().notNull(),
        status: appointmentStatus().notNull().default("pending"),
        checkedInAt: at(),
        cancelledAt: at(),
        cancelReason: text(),
    },
    (t) => [
        index().on(t.bankId, t.startsAt),
        index().on(t.donorId, t.startsAt),
        index().on(t.campSlotId),
    ],
);
