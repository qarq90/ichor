/** The ABO/Rh groups Haema matches on. Rare groups (e.g. Bombay hh) are out of MVP scope. */
export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

export type BloodGroup = (typeof BLOOD_GROUPS)[number];
