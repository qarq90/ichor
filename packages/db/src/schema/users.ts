import { boolean, date, index, integer, jsonb, pgTable, smallint, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import type { DisplaySettings, NotificationSettings } from "@haema/shared";
import { bloodBanks } from "./banks";
import { at, baseColumns, roundedCoordinate } from "./columns";
import {
    bloodGroup,
    bloodGroupStatus,
    contactSharing,
    exportStatus,
    gender,
    pushPlatform,
    role,
} from "./enums";

/**
 * Everyone with a Haema account: donors, requesters, bank staff and administrators. The row
 * is created on the first GET /me (CLAUDE.md §7); Clerk keeps the password and sessions.
 */
export const users = pgTable(
    "users",
    {
        ...baseColumns,
        clerkId: text().notNull(),
        role: role().notNull().default("user"),
        firstName: text().notNull(),
        lastName: text(),
        email: text(),
        /** The full number, encrypted on the server. Never logged or sent to other users. */
        phoneEncrypted: text(),
        /** "+91 98•••••210", safe to show and to put in audit entries. */
        phoneMasked: text(),
        phoneVerified: boolean().notNull().default(false),
        /** Set when the account is deleted; personal fields are cleared at the same time. */
        deletedAt: at(),
    },
    (t) => [uniqueIndex().on(t.clerkId)],
);

/**
 * A donor's health and matching details (profile spec §2). Kept apart from `users` so
 * requesters and staff who never donate have no row here.
 */
export const donorProfiles = pgTable(
    "donor_profiles",
    {
        ...baseColumns,
        userId: uuid()
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        /** Null while the donor doesn't know it; they aren't matched until a bank confirms it. */
        bloodGroup: bloodGroup(),
        bloodGroupStatus: bloodGroupStatus().notNull().default("unknown"),
        bloodGroupConfirmedByBankId: uuid().references(() => bloodBanks.id, { onDelete: "set null" }),
        bloodGroupConfirmedAt: at(),
        dateOfBirth: date({ mode: "string" }).notNull(),
        gender: gender().notNull(),
        weightKg: smallint().notNull(),
        city: text().notNull(),
        latRounded: roundedCoordinate(),
        lngRounded: roundedCoordinate(),
        /** Self-reported until a bank records a donation; after that the bank's record wins. */
        lastDonationDate: date({ mode: "string" }),
        lastDonationSetByBankId: uuid().references(() => bloodBanks.id, { onDelete: "set null" }),
        isAvailable: boolean().notNull().default(true),
        /** Availability comes back on by itself after this date. */
        pausedUntil: date({ mode: "string" }),
    },
    (t) => [
        uniqueIndex().on(t.userId),
        index().on(t.bloodGroup, t.city, t.isAvailable),
    ],
);

/** One row per user: the choices on the Settings pages, users and staff alike. */
export const userSettings = pgTable("user_settings", {
    userId: uuid()
        .primaryKey()
        .references(() => users.id, { onDelete: "cascade" }),
    /** Bumped on every save, so two tabs can't silently overwrite each other. */
    version: integer().notNull().default(1),
    notifications: jsonb().$type<NotificationSettings>().notNull(),
    /** Null until the user's display choices first reach the account (web DisplaySync). */
    display: jsonb().$type<DisplaySettings>(),
    contactSharing: contactSharing().notNull().default("private"),
    /** Staff-only preferences (landing page, density, confirmations); null for everyone else. */
    staff: jsonb().$type<Record<string, unknown>>(),
    updatedAt: at()
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
});

/** Expo push tokens; one user can have several devices. */
export const pushTokens = pgTable(
    "push_tokens",
    {
        ...baseColumns,
        userId: uuid()
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        token: text().notNull(),
        platform: pushPlatform().notNull(),
        lastUsedAt: at(),
    },
    (t) => [uniqueIndex().on(t.token), index().on(t.userId)],
);

/** "Download my data" (profile spec §3.2). The file is encrypted like any document. */
export const dataExports = pgTable(
    "data_exports",
    {
        ...baseColumns,
        userId: uuid()
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        status: exportStatus().notNull().default("pending"),
        objectKey: text(),
        expiresAt: at(),
    },
    (t) => [index().on(t.userId)],
);
