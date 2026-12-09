import { date, jsonb, pgEnum, pgTable, smallint, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import type { HealthAnswers, HealthResult } from "@haema/shared";
import { baseColumns } from "./columns";
import { users } from "./users";

export const healthOutcome = pgEnum("health_outcome", ["ok", "wait", "cannot_donate"]);

/**
 * A person's latest answers to the health check on their profile, and what they mean.
 * Medical: never logged, never shown to other users; audit entries name the action only.
 * Retaking it replaces the row.
 */
export const healthQuestionnaires = pgTable(
    "health_questionnaires",
    {
        ...baseColumns,
        userId: uuid()
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        /** HEALTH_QUESTIONNAIRE_VERSION the answers were given for. */
        version: smallint().notNull(),
        answers: jsonb().$type<HealthAnswers>().notNull(),
        outcome: healthOutcome().notNull(),
        /** The findings and notes, worked out by the server when the answers were saved. */
        result: jsonb().$type<HealthResult>().notNull(),
        /** The day the answers were given (India), which waits count from. */
        answeredOn: date({ mode: "string" }).notNull(),
    },
    (t) => [uniqueIndex().on(t.userId)],
);
