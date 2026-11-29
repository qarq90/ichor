export const GENDERS = ["male", "female", "other"] as const;
export type Gender = (typeof GENDERS)[number];

export const ROLES = ["user", "admin"] as const;
export type Role = (typeof ROLES)[number];
