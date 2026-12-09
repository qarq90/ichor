import type { HealthAnswers, HealthResult } from "@haema/shared";

/** GET/PUT /me/health-questionnaire: the person's latest health check. */
export type HealthCheck = {
    version: number;
    answers: HealthAnswers;
    result: HealthResult;
    /** YYYY-MM-DD, the day (India) the answers were given. */
    answeredOn: string;
    updatedAt: string;
};
