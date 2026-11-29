import { doublePrecision, index, integer, pgTable, text, time, timestamp, uuid } from "drizzle-orm/pg-core";
import { DEFAULT_DONATION_HOURS, DEFAULT_SLOT_CAPACITY } from "@haema/shared";
import { id, timestamps } from "./_common";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { bloodGroupEnum, componentEnum, unitStatusEnum } from "./enums";
import { donations } from "./donations";
import { bloodRequests } from "./requests";

export const bloodBanks = pgTable(
  "blood_banks",
  {
    id: id(),
    name: text().notNull(),
    address: text().notNull(),
    city: text().notNull(),
    // Public facility: exact location is shown on the map.
    latitude: doublePrecision().notNull(),
    longitude: doublePrecision().notNull(),
    phone: text(),
    openingHours: text(),
    // Donation booking hours in IST (CLAUDE.md dates rule: slots are IST, stored instants are UTC).
    donationOpens: time().notNull().default(DEFAULT_DONATION_HOURS.opens),
    donationCloses: time().notNull().default(DEFAULT_DONATION_HOURS.closes),
    slotCapacity: integer().notNull().default(DEFAULT_SLOT_CAPACITY),
    ...timestamps,
  },
  (t) => [index().on(t.city)],
);

export const inventoryUnits = pgTable(
  "inventory_units",
  {
    id: id(),
    bankId: uuid()
      .notNull()
      .references(() => bloodBanks.id, { onDelete: "cascade" }),
    bloodGroup: bloodGroupEnum().notNull(),
    component: componentEnum().notNull(),
    status: unitStatusEnum().notNull().default("available"),
    collectedAt: timestamp({ withTimezone: true }).notNull(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    // Set when units come from a recorded donation.
    donationId: uuid().references((): AnyPgColumn => donations.id, { onDelete: "set null" }),
    // Held for an approved request until it is fulfilled (issued) or released.
    reservedForRequestId: uuid().references((): AnyPgColumn => bloodRequests.id, { onDelete: "set null" }),
    issuedAt: timestamp({ withTimezone: true }),
    discardReason: text(),
    ...timestamps,
  },
  (t) => [index().on(t.bankId, t.bloodGroup, t.status, t.expiresAt), index().on(t.reservedForRequestId)],
);
