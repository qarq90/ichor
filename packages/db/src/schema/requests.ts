import { boolean, index, integer, pgTable, smallint, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { bloodBanks } from "./banks";
import { at, baseColumns, latitude, longitude } from "./columns";
import { bloodGroup, component, documentKind, gender, requestStatus, responseStatus, urgency } from "./enums";
import { users } from "./users";

/**
 * A request for blood for a patient. Lifecycle: pending → approved → fulfilled, or rejected /
 * cancelled. Only admins approve, reject or fulfil; only the requester cancels (CLAUDE.md §8).
 */
export const bloodRequests = pgTable(
    "blood_requests",
    {
        ...baseColumns,
        /** Short code people can quote, e.g. "REQ-2F8K". */
        reference: text().notNull(),
        /** Cleared if the requester deletes their account after the request is closed. */
        requesterId: uuid().references(() => users.id, { onDelete: "set null" }),
        /** The bank handling it, once one takes it on. */
        bankId: uuid().references(() => bloodBanks.id, { onDelete: "set null" }),
        patientName: text().notNull(),
        patientAge: smallint(),
        patientGender: gender(),
        bloodGroup: bloodGroup().notNull(),
        component: component().notNull().default("whole_blood"),
        unitsNeeded: smallint().notNull(),
        urgency: urgency().notNull().default("normal"),
        status: requestStatus().notNull().default("pending"),
        hospitalName: text().notNull(),
        /** The hospital's locality, the only place shown to donors, e.g. "Andheri East". */
        area: text().notNull(),
        city: text().notNull(),
        lat: latitude().notNull(),
        lng: longitude().notNull(),
        neededBy: at(),
        notes: text(),
        reviewedById: uuid().references(() => users.id, { onDelete: "set null" }),
        approvedAt: at(),
        rejectedAt: at(),
        rejectionReason: text(),
        fulfilledAt: at(),
        cancelledAt: at(),
    },
    (t) => [
        uniqueIndex().on(t.reference),
        index().on(t.status, t.bloodGroup, t.city),
        index().on(t.requesterId),
        index().on(t.bankId, t.status),
    ],
);

/** A donor's "I can donate" on a request. Requesters see only the first name and distance. */
export const requestResponses = pgTable(
    "request_responses",
    {
        ...baseColumns,
        requestId: uuid()
            .notNull()
            .references(() => bloodRequests.id, { onDelete: "cascade" }),
        donorId: uuid()
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        status: responseStatus().notNull().default("offered"),
        /** Rounded distance when they offered, so the list doesn't need their location again. */
        distanceKm: smallint(),
        /** The donor chose to share their phone and a bank confirmed them (profile spec D9). */
        phoneShared: boolean().notNull().default(false),
        confirmedAt: at(),
        withdrawnAt: at(),
    },
    (t) => [uniqueIndex().on(t.requestId, t.donorId), index().on(t.donorId)],
);

/** Lets a user stop updates about one request without changing their settings. */
export const requestMutes = pgTable(
    "request_mutes",
    {
        userId: uuid()
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        requestId: uuid()
            .notNull()
            .references(() => bloodRequests.id, { onDelete: "cascade" }),
        createdAt: at().notNull().defaultNow(),
    },
    (t) => [uniqueIndex().on(t.userId, t.requestId)],
);

/**
 * An uploaded file, encrypted on the server before it reaches Filebase (CLAUDE.md §11).
 * The key is random and the gateway URL is never stored; downloads go through the API.
 */
export const documents = pgTable(
    "documents",
    {
        ...baseColumns,
        /** Cleared when the owner deletes their account; the bank keeps it for its retention period. */
        ownerId: uuid().references(() => users.id, { onDelete: "set null" }),
        kind: documentKind().notNull(),
        requestId: uuid().references(() => bloodRequests.id, { onDelete: "cascade" }),
        objectKey: text().notNull(),
        cid: text().notNull(),
        mimeType: text().notNull(),
        sizeBytes: integer().notNull(),
        /** When a bank checked it, e.g. a requisition before approving the request. */
        verifiedById: uuid().references(() => users.id, { onDelete: "set null" }),
        verifiedAt: at(),
        /** Delete the file after this date (retention period, profile spec D19). */
        deleteAfter: at(),
    },
    (t) => [uniqueIndex().on(t.objectKey), index().on(t.requestId), index().on(t.ownerId)],
);
