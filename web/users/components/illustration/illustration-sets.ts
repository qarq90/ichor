import type { IllustrationName } from "./illustration";

/**
 * Nine illustrations per kind of screen; one is picked at random on each visit. An
 * illustration can sit in more than one set, since there are only 21 to go round.
 */
export const ILLUSTRATION_SETS = {
    /** Nothing here yet: calm, idle, at-rest scenes. */
    empty: [
        "meditation",
        "yoga",
        "stability-ball",
        "dance-workout",
        "morning-workout",
        "indoor-bike",
        "working-out",
        "healthy-habit",
        "fitness-influencer-avatar",
    ],
    /** Sign in first: personal, clinical scenes about your own health. */
    "sign-in": [
        "doctor",
        "doctors",
        "medical-care",
        "medical-representative",
        "medicine",
        "doctors-orders",
        "personal-training",
        "fitness-stats",
        "scientist",
    ],
    /** Not found or something went wrong: hurt, puzzled or investigating. */
    error: [
        "injured",
        "scientist",
        "medical-research",
        "doctors-orders",
        "fitness-stats",
        "medical-representative",
        "doctor",
        "medicine",
        "indoor-bike",
    ],
    /** Done: request sent, appointment booked. Upbeat, active scenes. */
    success: [
        "dance-workout",
        "athletes-training",
        "morning-workout",
        "healthy-habit",
        "yoga",
        "fitness-influencer-avatar",
        "personal-training",
        "doctors",
        "working-out",
    ],
} as const satisfies Record<string, readonly IllustrationName[]>;

export type IllustrationSet = keyof typeof ILLUSTRATION_SETS;

export function isIllustrationSet(value: string): value is IllustrationSet {
    return value in ILLUSTRATION_SETS;
}
