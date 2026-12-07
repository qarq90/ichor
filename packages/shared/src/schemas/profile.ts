import { z } from "zod";
import { BLOOD_GROUPS } from "../constants/blood-groups";
import {
    GENDERS,
    PROFILE_MAX_AGE,
    PROFILE_MAX_WEIGHT_KG,
    PROFILE_MIN_AGE,
    PROFILE_MIN_WEIGHT_KG,
    UNKNOWN_BLOOD_GROUP,
} from "../constants/profile";

const isoDate = z.iso.date({ error: "Enter a real date" });

/** Whole years between a YYYY-MM-DD date and `today` (UTC). */
function ageOn(dob: string, today: Date): number {
    const [y = 0, m = 0, d = 0] = dob.split("-").map(Number);
    const month = today.getUTCMonth() + 1;
    const beforeBirthday = month < m || (month === m && today.getUTCDate() < d);
    return today.getUTCFullYear() - y - (beforeBirthday ? 1 : 0);
}

function todayIso(): string {
    return new Date().toISOString().slice(0, 10);
}

/** "My details" on the profile page (spec §2.3). The location pin is added with the map. */
export const myDetailsSchema = z.object({
    bloodGroup: z.enum([...BLOOD_GROUPS, UNKNOWN_BLOOD_GROUP] as const, { error: "Choose a blood group" }),
    dateOfBirth: isoDate.refine(
        (dob) => {
            const age = ageOn(dob, new Date());
            return age >= PROFILE_MIN_AGE && age <= PROFILE_MAX_AGE;
        },
        { error: `Age must be between ${PROFILE_MIN_AGE} and ${PROFILE_MAX_AGE}` },
    ),
    gender: z.enum(GENDERS, { error: "Choose an option" }),
    weightKg: z
        .number({ error: "Enter your weight in kg" })
        .int({ error: "Use whole kilograms" })
        .min(PROFILE_MIN_WEIGHT_KG, { error: `At least ${PROFILE_MIN_WEIGHT_KG} kg` })
        .max(PROFILE_MAX_WEIGHT_KG, { error: `At most ${PROFILE_MAX_WEIGHT_KG} kg` }),
    lastDonationDate: isoDate
        .refine((date) => date <= todayIso(), { error: "Can't be in the future" })
        .nullable(),
    city: z.string().trim().min(1, { error: "Choose your city" }),
});

export type MyDetails = z.infer<typeof myDetailsSchema>;

/** The availability switch and "Pause until" (spec §2.1). */
export const availabilitySchema = z.object({
    available: z.boolean(),
    pausedUntil: isoDate.nullable(),
});

export type Availability = z.infer<typeof availabilitySchema>;
