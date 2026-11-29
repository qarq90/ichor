import { addDays, differenceInYears, parseISO, startOfDay } from "date-fns";
import {
  DONATION_INTERVAL_DAYS,
  MAX_DONOR_AGE_YEARS,
  MIN_DONOR_AGE_YEARS,
  MIN_WEIGHT_KG,
} from "../constants/eligibility";
import type { Gender } from "../constants/profile";

export type EligibilityInput = {
  dateOfBirth: Date;
  gender: Gender;
  weightKg: number;
  lastDonationDate?: Date | null;
};

export type EligibilityResult = {
  eligible: boolean;
  reasons: string[];
  /** Set when the only blocker is the donation interval. */
  nextEligibleDate?: Date;
};

export function checkEligibility(profile: EligibilityInput, today: Date): EligibilityResult {
  const reasons: string[] = [];
  const day = startOfDay(today);

  const age = differenceInYears(day, startOfDay(profile.dateOfBirth));
  if (age < MIN_DONOR_AGE_YEARS) reasons.push(`You must be at least ${MIN_DONOR_AGE_YEARS} years old.`);
  if (age > MAX_DONOR_AGE_YEARS) reasons.push(`Donors must be ${MAX_DONOR_AGE_YEARS} or younger.`);

  if (profile.weightKg < MIN_WEIGHT_KG) reasons.push(`You must weigh at least ${MIN_WEIGHT_KG} kg.`);

  let nextEligibleDate: Date | undefined;
  if (profile.lastDonationDate) {
    const next = addDays(startOfDay(profile.lastDonationDate), DONATION_INTERVAL_DAYS[profile.gender]);
    if (next > day) {
      reasons.push(`You need ${DONATION_INTERVAL_DAYS[profile.gender]} days between whole-blood donations.`);
      nextEligibleDate = next;
    }
  }

  return {
    eligible: reasons.length === 0,
    reasons,
    // Only a waiting period has a date when it ends; age/weight blockers don't.
    ...(nextEligibleDate && reasons.length === 1 ? { nextEligibleDate } : {}),
  };
}

/** Stored profile fields ("YYYY-MM-DD" strings) → checkEligibility input, as local calendar dates. */
export function eligibilityInputFromProfile(profile: {
  dateOfBirth: string;
  gender: Gender;
  weightKg: number;
  lastDonationDate: string | null;
}): EligibilityInput {
  return {
    dateOfBirth: parseISO(profile.dateOfBirth),
    gender: profile.gender,
    weightKg: profile.weightKg,
    lastDonationDate: profile.lastDonationDate ? parseISO(profile.lastDonationDate) : null,
  };
}
