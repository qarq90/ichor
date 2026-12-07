import { numeric, timestamp, uuid } from "drizzle-orm/pg-core";

/*
 * Column names are written in camelCase here and stored in snake_case: the client and
 * drizzle.config.ts both set `casing: "snake_case"`.
 */

/** Every table's id, created_at and updated_at (CLAUDE.md §6). */
export const baseColumns = {
    id: uuid().primaryKey().defaultRandom(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
};

/** A UTC moment. */
export const at = () => timestamp({ withTimezone: true });

/** A place's exact coordinates, for public places like banks, camps and hospitals. */
export const latitude = () => numeric({ precision: 9, scale: 6, mode: "number" });
export const longitude = () => numeric({ precision: 9, scale: 6, mode: "number" });

/** A person's location, rounded to 2 decimals (about 1 km); exact homes are never stored. */
export const roundedCoordinate = () => numeric({ precision: 5, scale: 2, mode: "number" });
