import { index, integer, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { id, timestamps } from "./_common";
import { users } from "./users";
import { bloodBanks } from "./blood-banks";
import { appointments } from "./appointments";

// Rows are created by admins when recording a donation (transaction with inventory_units).
export const donations = pgTable(
  "donations",
  {
    id: id(),
    donorId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    bankId: uuid()
      .notNull()
      .references(() => bloodBanks.id, { onDelete: "restrict" }),
    appointmentId: uuid().references(() => appointments.id, { onDelete: "set null" }),
    donatedAt: timestamp({ withTimezone: true }).notNull(),
    volumeMl: integer().notNull().default(350),
    ...timestamps,
  },
  (t) => [index().on(t.donorId, t.donatedAt)],
);
