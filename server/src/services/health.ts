import { assessHealth, type HealthAnswers, type HealthResult } from "@haema/shared";
import { eq, schema } from "@haema/db";
import { db } from "../lib/db";
import { userIdFor } from "./users";

const { healthQuestionnaires, auditLogs } = schema;

/** What the Profile page gets back. Only ever sent to the person it belongs to. */
export type HealthCheck = {
    version: number;
    answers: HealthAnswers;
    result: HealthResult;
    answeredOn: string;
    updatedAt: string;
};

/** Today in India, as YYYY-MM-DD; waits count from the day the answers were given. */
export function todayInIndia(): string {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

export async function getHealthCheck(clerkId: string): Promise<HealthCheck | null> {
    const userId = await userIdFor(clerkId);
    const [row] = await db
        .select()
        .from(healthQuestionnaires)
        .where(eq(healthQuestionnaires.userId, userId));
    return row
        ? {
              version: row.version,
              answers: row.answers,
              result: row.result,
              answeredOn: row.answeredOn,
              updatedAt: row.updatedAt.toISOString(),
          }
        : null;
}

/**
 * Saves new answers, replacing any earlier ones. The result is worked out here, never taken
 * from the client, and the audit entry names the action only: no answers.
 */
export async function saveHealthCheck(
    clerkId: string,
    version: number,
    answers: HealthAnswers,
): Promise<HealthCheck> {
    const userId = await userIdFor(clerkId);
    const answeredOn = todayInIndia();
    const result = assessHealth(answers, answeredOn);
    const values = { version, answers, result, outcome: result.outcome, answeredOn };

    const [row] = await db
        .insert(healthQuestionnaires)
        .values({ userId, ...values })
        .onConflictDoUpdate({
            target: healthQuestionnaires.userId,
            set: { ...values, updatedAt: new Date() },
        })
        .returning();
    if (!row) throw new Error("The health check upsert returned no row.");

    await db.insert(auditLogs).values({
        actorId: userId,
        action: "health_questionnaire.submit",
        entityType: "health_questionnaire",
        entityId: row.id,
    });

    return {
        version: row.version,
        answers: row.answers,
        result: row.result,
        answeredOn: row.answeredOn,
        updatedAt: row.updatedAt.toISOString(),
    };
}
