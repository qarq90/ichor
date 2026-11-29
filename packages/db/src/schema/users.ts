import { boolean, date, doublePrecision, index, integer, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { id, timestamps } from "./_common";
import { bloodGroupEnum, genderEnum, roleEnum } from "./enums";

export const users = pgTable("users", {
  id: id(),
  clerkId: text().notNull().unique(),
  email: text(),
  firstName: text(),
  // Mirrors Clerk publicMetadata.role; refreshed from Clerk, never from client input.
  role: roleEnum().notNull().default("user"),
  ...timestamps,
});

export const donorProfiles = pgTable(
  "donor_profiles",
  {
    id: id(),
    userId: uuid()
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),
    bloodGroup: bloodGroupEnum().notNull(),
    dateOfBirth: date({ mode: "string" }).notNull(),
    gender: genderEnum().notNull(),
    weightKg: integer().notNull(),
    city: text().notNull(),
    // Exact location is never shown to other users (CLAUDE.md §13); used only for distance.
    latitude: doublePrecision(),
    longitude: doublePrecision(),
    lastDonationDate: date({ mode: "string" }),
    isAvailable: boolean().notNull().default(true),
    ...timestamps,
  },
  (t) => [index().on(t.bloodGroup, t.city, t.isAvailable)],
);
