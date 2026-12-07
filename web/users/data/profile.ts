import type { GENDERS } from "@haema/shared";

/** How each gender answer reads on the profile form. */
export const GENDER_LABELS = {
    male: "Male",
    female: "Female",
    other: "Other",
    prefer_not_to_say: "Prefer not to say",
} as const satisfies Record<(typeof GENDERS)[number], string>;
