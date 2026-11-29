// NBTC-based guidance values for a student project — not medical advice.
// Single source of truth: change here, nowhere else.
export const MIN_DONOR_AGE_YEARS = 18;
export const MAX_DONOR_AGE_YEARS = 65;
export const MIN_WEIGHT_KG = 45;

export const DONATION_INTERVAL_DAYS = {
  male: 90,
  female: 120,
  // No NBTC figure for "other": use the longer interval to stay conservative.
  other: 120,
} as const;

export const ELIGIBILITY_DISCLAIMER =
  "This check uses general NBTC guidance and is not medical advice. Staff at the blood bank make the final decision.";
