import { index, integer, jsonb, pgTable, primaryKey, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { at, baseColumns } from "./columns";
import { donations } from "./donations";
import { squadRole } from "./enums";
import { users } from "./users";

/*
 * HemoQuest: badges, points and squads that reward donating. Everything here is earned from
 * real records (donations, responses); none of it changes who can donate or be matched.
 */

/** A badge anyone can earn, e.g. "First Drop" or "Lifesaver ×5". */
export const badges = pgTable(
    "badges",
    {
        ...baseColumns,
        /** Stable key the server awards by, e.g. "first_drop". */
        code: text().notNull(),
        name: text().notNull(),
        description: text().notNull(),
        icon: text().notNull(),
        /** What earns it, read by the server, e.g. { donations: 5 }. */
        criteria: jsonb().$type<Record<string, unknown>>().notNull(),
    },
    (t) => [uniqueIndex().on(t.code)],
);

export const userBadges = pgTable(
    "user_badges",
    {
        userId: uuid()
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        badgeId: uuid()
            .notNull()
            .references(() => badges.id, { onDelete: "cascade" }),
        awardedAt: at().notNull().defaultNow(),
    },
    (t) => [primaryKey({ columns: [t.userId, t.badgeId] })],
);

/** Points, as a ledger: a score is the sum, and every point says where it came from. */
export const questPoints = pgTable(
    "quest_points",
    {
        id: uuid().primaryKey().defaultRandom(),
        userId: uuid()
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        points: integer().notNull(),
        /** e.g. "donation", "emergency_response", "referral". */
        reason: text().notNull(),
        donationId: uuid().references(() => donations.id, { onDelete: "set null" }),
        createdAt: at().notNull().defaultNow(),
    },
    (t) => [index().on(t.userId, t.createdAt)],
);

/** A team that donates together, e.g. a college class, with its own leaderboard. */
export const squads = pgTable(
    "squads",
    {
        ...baseColumns,
        name: text().notNull(),
        city: text(),
        /** Shared to let people join. */
        inviteCode: text().notNull(),
        createdById: uuid().references(() => users.id, { onDelete: "set null" }),
    },
    (t) => [uniqueIndex().on(t.inviteCode)],
);

export const squadMembers = pgTable(
    "squad_members",
    {
        squadId: uuid()
            .notNull()
            .references(() => squads.id, { onDelete: "cascade" }),
        userId: uuid()
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        role: squadRole().notNull().default("member"),
        joinedAt: at().notNull().defaultNow(),
    },
    (t) => [primaryKey({ columns: [t.squadId, t.userId] }), index().on(t.userId)],
);
