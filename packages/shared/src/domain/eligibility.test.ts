import { describe, expect, it } from "vitest";
import { checkEligibility, type EligibilityInput } from "./eligibility";

const today = new Date(2026, 10, 28); // 28 Nov 2026, local time
const base: EligibilityInput = {
  dateOfBirth: new Date(1995, 0, 1),
  gender: "male",
  weightKg: 70,
  lastDonationDate: null,
};

describe("checkEligibility", () => {
  it("accepts a healthy adult who has never donated", () => {
    expect(checkEligibility(base, today)).toEqual({ eligible: true, reasons: [] });
  });

  it.each([
    ["17 years old", new Date(2009, 10, 29), false],
    ["exactly 18 today", new Date(2008, 10, 28), true],
    ["65", new Date(1961, 0, 1), true],
    ["66", new Date(1960, 0, 1), false],
  ])("age: %s → eligible %s", (_label, dateOfBirth, eligible) => {
    expect(checkEligibility({ ...base, dateOfBirth }, today).eligible).toBe(eligible);
  });

  it.each([
    [44, false],
    [45, true],
  ])("weight %s kg → eligible %s", (weightKg, eligible) => {
    expect(checkEligibility({ ...base, weightKg }, today).eligible).toBe(eligible);
  });

  it("males wait 90 days between donations", () => {
    const at89 = checkEligibility({ ...base, lastDonationDate: new Date(2026, 7, 31) }, today); // 89 days ago
    expect(at89.eligible).toBe(false);
    expect(at89.nextEligibleDate).toEqual(new Date(2026, 10, 29));

    const at90 = checkEligibility({ ...base, lastDonationDate: new Date(2026, 7, 30) }, today);
    expect(at90.eligible).toBe(true);
  });

  it("females wait 120 days between donations", () => {
    const female = { ...base, gender: "female" as const };
    expect(checkEligibility({ ...female, lastDonationDate: new Date(2026, 7, 30) }, today).eligible).toBe(false);
    expect(checkEligibility({ ...female, lastDonationDate: new Date(2026, 6, 31) }, today).eligible).toBe(true);
  });

  it("'other' uses the conservative 120-day interval", () => {
    const other = { ...base, gender: "other" as const };
    expect(checkEligibility({ ...other, lastDonationDate: new Date(2026, 7, 30) }, today).eligible).toBe(false);
  });

  it("collects every reason and omits nextEligibleDate when not only the interval blocks", () => {
    const result = checkEligibility(
      { ...base, weightKg: 40, dateOfBirth: new Date(2010, 0, 1), lastDonationDate: new Date(2026, 10, 1) },
      today,
    );
    expect(result.eligible).toBe(false);
    expect(result.reasons).toHaveLength(3);
    expect(result.nextEligibleDate).toBeUndefined();
  });
});

describe("eligibilityInputFromProfile", () => {
  it("reads stored dates as local calendar days, not UTC instants", async () => {
    const { eligibilityInputFromProfile } = await import("./eligibility");
    const input = eligibilityInputFromProfile({ dateOfBirth: "2008-11-28", gender: "male", weightKg: 60, lastDonationDate: null });
    expect(input.dateOfBirth).toEqual(new Date(2008, 10, 28));
    // Exactly 18 on 28 Nov 2026 regardless of the machine's timezone.
    expect(checkEligibility(input, new Date(2026, 10, 28)).eligible).toBe(true);
  });
});
