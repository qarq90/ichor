import { z } from "zod";
import { BLOOD_GROUPS } from "../constants/blood-groups";
import { GENDERS, ROLES } from "../constants/profile";

const isoDate = z.iso.date({ message: "Use YYYY-MM-DD" });

/** Body of PUT /api/v1/me/profile; also drives the onboarding form. */
export const donorProfileInputSchema = z
  .object({
    bloodGroup: z.enum(BLOOD_GROUPS, { message: "Select your blood group" }),
    dateOfBirth: isoDate,
    gender: z.enum(GENDERS, { message: "Select an option" }),
    weightKg: z.number({ message: "Enter your weight in kg" }).int().min(20, "Enter your weight in kg").max(300, "Enter your weight in kg"),
    city: z.string().trim().min(2, "Enter your city").max(100),
    latitude: z.number().min(-90).max(90).nullable(),
    longitude: z.number().min(-180).max(180).nullable(),
    lastDonationDate: isoDate.nullable(),
  })
  .refine((v) => (v.latitude === null) === (v.longitude === null), {
    message: "Location needs both latitude and longitude",
    path: ["latitude"],
  });
export type DonorProfileInput = z.infer<typeof donorProfileInputSchema>;

/** Body of PATCH /api/v1/me/availability. */
export const availabilityInputSchema = z.object({ isAvailable: z.boolean() });
export type AvailabilityInput = z.infer<typeof availabilityInputSchema>;

export const donorProfileSchema = z.object({
  bloodGroup: z.enum(BLOOD_GROUPS),
  dateOfBirth: isoDate,
  gender: z.enum(GENDERS),
  weightKg: z.number(),
  city: z.string(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  lastDonationDate: isoDate.nullable(),
  isAvailable: z.boolean(),
});
export type DonorProfileDTO = z.infer<typeof donorProfileSchema>;

/** Response of GET /api/v1/me. */
export const meSchema = z.object({
  id: z.uuid(),
  email: z.string().nullable(),
  firstName: z.string().nullable(),
  role: z.enum(ROLES),
  profile: donorProfileSchema.nullable(),
});
export type MeDTO = z.infer<typeof meSchema>;
