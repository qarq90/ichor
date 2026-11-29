import { timestamp, uuid } from "drizzle-orm/pg-core";

// Every table gets these (CLAUDE.md §6). Column names become snake_case via `casing`.
export const id = () => uuid().primaryKey().defaultRandom();

export const timestamps = {
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};
