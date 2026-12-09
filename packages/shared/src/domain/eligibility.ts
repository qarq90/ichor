import { DONATION_INTERVAL_DAYS, DONOR_MAX_AGE, DONOR_MIN_AGE, MIN_WEIGHT_KG } from "../constants/eligibility";
import type { GENDERS } from "../constants/profile";

/** What eligibility needs from a donor profile. Dates are YYYY-MM-DD. */
export type EligibilityProfile = {
    dateOfBirth: string;
    gender: (typeof GENDERS)[number];
    weightKg: number;
    lastDonationDate: string | null;
};

export type Eligibility = {
    eligible: boolean;
    /** Why they can't donate yet, in the order checked. Empty when eligible. */
    reasons: string[];
    /** The first day they can donate, as YYYY-MM-DD. Only when every reason is a wait. */
    nextEligibleDate?: string;
};

function parts(iso: string): [number, number, number] {
    const [y = 0, m = 0, d = 0] = iso.split("-").map(Number);
    return [y, m, d];
}

function addDays(iso: string, days: number): string {
    const [y, m, d] = parts(iso);
    return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** The day someone turns `years`. A 29 February birthday counts from 1 March in other years. */
function birthday(dob: string, years: number): string {
    const [y, m, d] = parts(dob);
    return new Date(Date.UTC(y + years, m - 1, d)).toISOString().slice(0, 10);
}

/**
 * Can this donor give whole blood on `today` (YYYY-MM-DD)? Uses the NBTC-based values in
 * constants/eligibility.ts. A guide only: the blood bank checks again on the day.
 */
export function checkEligibility(profile: EligibilityProfile, today: string): Eligibility {
    const reasons: string[] = [];
    const waits: string[] = [];
    let blocked = false;

    const adultFrom = birthday(profile.dateOfBirth, DONOR_MIN_AGE);
    if (today < adultFrom) {
        reasons.push(`You need to be at least ${DONOR_MIN_AGE} to donate.`);
        waits.push(adultFrom);
    } else if (today >= birthday(profile.dateOfBirth, DONOR_MAX_AGE + 1)) {
        reasons.push(`Donors must be ${DONOR_MAX_AGE} or younger.`);
        blocked = true;
    }

    if (profile.weightKg < MIN_WEIGHT_KG) {
        reasons.push(`You need to weigh at least ${MIN_WEIGHT_KG} kg to donate.`);
        blocked = true;
    }

    if (profile.lastDonationDate) {
        const days = DONATION_INTERVAL_DAYS[profile.gender];
        const nextAfterDonation = addDays(profile.lastDonationDate, days);
        if (today < nextAfterDonation) {
            reasons.push(`${days} days need to pass between whole-blood donations.`);
            waits.push(nextAfterDonation);
        }
    }

    if (reasons.length === 0) return { eligible: true, reasons };
    if (blocked) return { eligible: false, reasons };
    return { eligible: false, reasons, nextEligibleDate: waits.sort().at(-1) };
}
