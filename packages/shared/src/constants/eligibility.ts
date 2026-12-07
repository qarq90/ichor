import type { GENDERS } from "./profile";

/*
 * Donor eligibility, based on India's NBTC guidance (CLAUDE.md §8). These are guidance
 * values for a student project, not medical advice; the UI shows that disclaimer.
 */

/** Donors must be 18–65 years old. */
export const DONOR_MIN_AGE = 18;
export const DONOR_MAX_AGE = 65;

/** One minimum for the MVP: 45 kg (a 350 ml whole-blood donation). */
export const MIN_WEIGHT_KG = 45;

/**
 * Days needed between whole-blood donations. "Other" and "Prefer not to say" use the
 * longer interval (Profile and Settings spec, D17).
 */
export const DONATION_INTERVAL_DAYS = {
    male: 90,
    female: 120,
    other: 120,
    prefer_not_to_say: 120,
} as const satisfies Record<(typeof GENDERS)[number], number>;
