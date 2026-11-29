import { index, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { id, timestamps } from "./_common";
import { appointmentStatusEnum } from "./enums";
import { users } from "./users";
import { bloodBanks } from "./blood-banks";

export const appointments = pgTable(
  "appointments",
  {
    id: id(),
    donorId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    bankId: uuid()
      .notNull()
      .references(() => bloodBanks.id, { onDelete: "cascade" }),
    /** Slot start (UTC instant of an IST slot). */
    startsAt: timestamp({ withTimezone: true }).notNull(),
    status: appointmentStatusEnum().notNull().default("scheduled"),
    ...timestamps,
  },
  (t) => [index().on(t.bankId, t.startsAt, t.status), index().on(t.donorId, t.startsAt)],
);
