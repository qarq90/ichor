import { describe, expect, it } from "vitest";
import { checkEligibility, type EligibilityProfile } from "./eligibility";

const TODAY = "2026-12-09";

const DONOR: EligibilityProfile = {
    dateOfBirth: "1995-06-15",
    gender: "male",
    weightKg: 70,
    lastDonationDate: null,
};

describe("checkEligibility", () => {
    it("lets a healthy adult who has never donated give blood", () => {
        expect(checkEligibility(DONOR, TODAY)).toEqual({ eligible: true, reasons: [] });
    });

    it.each([
        ["the day before their 18th birthday", "2008-12-10", false],
        ["on their 18th birthday", "2008-12-09", true],
        ["on their 65th birthday", "1961-12-09", true],
        ["on their 66th birthday", "1960-12-09", false],
    ])("checks age %s", (_, dateOfBirth, eligible) => {
        expect(checkEligibility({ ...DONOR, dateOfBirth }, TODAY).eligible).toBe(eligible);
    });

    it("tells someone under 18 when they can start", () => {
        const result = checkEligibility({ ...DONOR, dateOfBirth: "2010-03-01" }, TODAY);
        expect(result.nextEligibleDate).toBe("2028-03-01");
    });

    it("gives no date to someone over 65", () => {
        const result = checkEligibility({ ...DONOR, dateOfBirth: "1950-01-01" }, TODAY);
        expect(result).toEqual({ eligible: false, reasons: ["Donors must be 65 or younger."] });
    });

    it.each([
        [44, false],
        [45, true],
    ])("needs at least 45 kg (%i kg)", (weightKg, eligible) => {
        const result = checkEligibility({ ...DONOR, weightKg }, TODAY);
        expect(result.eligible).toBe(eligible);
        expect(result.nextEligibleDate).toBeUndefined();
    });

    it.each([
        ["male", "2026-09-10", "2026-12-09", true],
        ["male", "2026-09-11", "2026-12-10", false],
        ["female", "2026-08-11", "2026-12-09", true],
        ["female", "2026-08-12", "2026-12-10", false],
        ["other", "2026-08-12", "2026-12-10", false],
        ["prefer_not_to_say", "2026-08-11", "2026-12-09", true],
    ] as const)("waits for a %s donor who last gave on %s", (gender, lastDonationDate, from, eligible) => {
        const result = checkEligibility({ ...DONOR, gender, lastDonationDate }, TODAY);
        expect(result.eligible).toBe(eligible);
        if (!eligible) expect(result.nextEligibleDate).toBe(from);
    });

    it("takes the later date when there are two waits", () => {
        const result = checkEligibility(
            { ...DONOR, dateOfBirth: "2008-12-20", lastDonationDate: "2026-11-01" },
            TODAY,
        );
        expect(result.reasons).toHaveLength(2);
        expect(result.nextEligibleDate).toBe("2027-01-30");
    });

    it("drops the date when a wait comes with a lasting reason", () => {
        const result = checkEligibility({ ...DONOR, weightKg: 40, lastDonationDate: "2026-11-01" }, TODAY);
        expect(result.reasons).toHaveLength(2);
        expect(result.nextEligibleDate).toBeUndefined();
    });
});
