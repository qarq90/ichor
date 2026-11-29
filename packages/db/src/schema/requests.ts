import { date, doublePrecision, index, integer, pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";
import { id, timestamps } from "./_common";
import {
  bloodGroupEnum,
  componentEnum,
  documentMimeEnum,
  requestStatusEnum,
  responseStatusEnum,
  urgencyEnum,
} from "./enums";
import { users } from "./users";

export const bloodRequests = pgTable(
  "blood_requests",
  {
    id: id(),
    requesterId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    patientName: text().notNull(),
    bloodGroup: bloodGroupEnum().notNull(),
    component: componentEnum().notNull(),
    unitsNeeded: integer().notNull(),
    urgency: urgencyEnum().notNull(),
    status: requestStatusEnum().notNull().default("pending"),
    hospitalName: text().notNull(),
    city: text().notNull(),
    latitude: doublePrecision(),
    longitude: doublePrecision(),
    contactPhone: text().notNull(),
    neededBy: date({ mode: "string" }),
    notes: text(),
    // Requisition / prescription: encrypted object on Filebase (CLAUDE.md §11).
    documentKey: text(),
    documentCid: text(),
    documentMime: documentMimeEnum(),
    documentSize: integer(),
    documentUploadedAt: timestamp({ withTimezone: true }),
    // Admin review (approve / reject).
    reviewedBy: uuid().references(() => users.id, { onDelete: "set null" }),
    reviewedAt: timestamp({ withTimezone: true }),
    rejectionReason: text(),
    ...timestamps,
  },
  (t) => [index().on(t.status, t.bloodGroup, t.city), index().on(t.requesterId)],
);

export const requestResponses = pgTable(
  "request_responses",
  {
    id: id(),
    requestId: uuid()
      .notNull()
      .references(() => bloodRequests.id, { onDelete: "cascade" }),
    donorId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: responseStatusEnum().notNull().default("offered"),
    ...timestamps,
  },
  // One response per donor per request; withdrawing flips status instead of deleting.
  (t) => [unique().on(t.requestId, t.donorId), index().on(t.donorId)],
);
