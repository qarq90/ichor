/** Answers to "Gender" on a donor profile. Used only to pick the donation interval. */
export const GENDERS = ["male", "female", "other", "prefer_not_to_say"] as const;

/** A donor's blood group may be unknown; they aren't matched until a bank confirms it. */
export const UNKNOWN_BLOOD_GROUP = "unknown" as const;

/** Ages accepted for a date of birth. Eligibility (18–65) is checked separately. */
export const PROFILE_MIN_AGE = 16;
export const PROFILE_MAX_AGE = 100;

/** Weights accepted on a profile, in whole kilograms. */
export const PROFILE_MIN_WEIGHT_KG = 30;
export const PROFILE_MAX_WEIGHT_KG = 250;

/** How far ahead a donor can pause their availability. */
export const AVAILABILITY_PAUSE_MIN_DAYS = 1;
export const AVAILABILITY_PAUSE_MAX_DAYS = 180;
