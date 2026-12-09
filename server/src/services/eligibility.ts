import { checkEligibility, type EligibilityProfile, type HealthResult } from "@haema/shared";
import { eq, schema } from "@haema/db";
import { db } from "../lib/db";
import { todayInIndia } from "./health";
import { userIdFor } from "./users";

const { donorProfiles, healthQuestionnaires } = schema;

/** GET /me/eligibility. */
export type MyEligibility = {
    canDonate: boolean;
    nextEligibleOn: string | null;
    reasons: string[];
};

/** GET /me/eligibility: profile rules plus the latest health check. */
export async function getEligibility(clerkId: string): Promise<MyEligibility> {
    return eligibilityForUser(await userIdFor(clerkId));
}

/** The same answer for any donor by their `users` id; used by GET /me and the admin donor view. */
export async function eligibilityForUser(userId: string): Promise<MyEligibility> {
    const [donor] = await db.select().from(donorProfiles).where(eq(donorProfiles.userId, userId));
    if (!donor) {
        return {
            canDonate: false,
            nextEligibleOn: null,
            reasons: ["Add your date of birth, weight and city in My details to see when you can donate."],
        };
    }
    const [check] = await db
        .select({ result: healthQuestionnaires.result })
        .from(healthQuestionnaires)
        .where(eq(healthQuestionnaires.userId, userId));
    return combineEligibility(donor, check?.result ?? null, todayInIndia());
}

/**
 * Profile rules (age, weight, gap since the last donation) plus the latest health check, on
 * `today`. A health-check wait that has passed no longer counts; one that can't pass blocks for good.
 */
export function combineEligibility(
    donor: EligibilityProfile,
    health: HealthResult | null,
    today: string,
): MyEligibility {
    const profile = checkEligibility(donor, today);
    const reasons = [...profile.reasons];
    let blocked = !profile.eligible && !profile.nextEligibleDate;
    const waits = profile.nextEligibleDate ? [profile.nextEligibleDate] : [];

    for (const finding of health?.findings ?? []) {
        if (!finding.until) {
            reasons.push(finding.reason);
            blocked = true;
        } else if (finding.until > today) {
            reasons.push(finding.reason);
            waits.push(finding.until);
        }
    }

    if (reasons.length === 0) return { canDonate: true, nextEligibleOn: null, reasons };
    return { canDonate: false, nextEligibleOn: blocked ? null : (waits.sort().at(-1) ?? null), reasons };
}
