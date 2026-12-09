import type { IllustrationName } from "@/types/illustration";

/** The illustrations in public/illustrations, by the short name in their file name. */
export const ILLUSTRATION_FILES = {
    "athletes-training": "undraw_athletes-training_koqa.svg",
    "dance-workout": "undraw_dance-workout_sowy.svg",
    doctor: "undraw_doctor_xq63.svg",
    "doctors-orders": "undraw_doctors-orders_a8sv.svg",
    doctors: "undraw_doctors_djoj.svg",
    "fitness-influencer-avatar": "undraw_fitness-influencer-avatar_04j0.svg",
    "fitness-stats": "undraw_fitness-stats_bd09.svg",
    "healthy-habit": "undraw_healthy-habit_2ata.svg",
    "indoor-bike": "undraw_indoor-bike_h658.svg",
    injured: "undraw_injured_0ynx.svg",
    "medical-care": "undraw_medical-care_7m9g.svg",
    "medical-representative": "undraw_medical-representative_k331.svg",
    "medical-research": "undraw_medical-research_pze7.svg",
    medicine: "undraw_medicine_hqqg.svg",
    meditation: "undraw_meditation_k4oa.svg",
    "morning-workout": "undraw_morning-workout_73u9.svg",
    "personal-training": "undraw_personal-training_jq54.svg",
    scientist: "undraw_scientist_5td0.svg",
    "stability-ball": "undraw_stability-ball_fxne.svg",
    "working-out": "undraw_working-out_6ksl.svg",
    yoga: "undraw_yoga_i399.svg",
} as const;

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
