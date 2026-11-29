import { describe, expect, it } from "vitest";
import { BLOOD_GROUPS, type BloodGroup } from "../constants/blood-groups";
import { canDonateTo, compatibleDonorsFor, compatibleRecipientsFor } from "./compatibility";

// Written out independently of the implementation's table: recipient → allowed donors (CLAUDE.md §8).
const EXPECTED: Record<BloodGroup, BloodGroup[]> = {
  "O-": ["O-"],
  "O+": ["O-", "O+"],
  "A-": ["O-", "A-"],
  "A+": ["O-", "O+", "A-", "A+"],
  "B-": ["O-", "B-"],
  "B+": ["O-", "O+", "B-", "B+"],
  "AB-": ["O-", "A-", "B-", "AB-"],
  "AB+": ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
};

const pairs = BLOOD_GROUPS.flatMap((donor) =>
  BLOOD_GROUPS.map((recipient) => [donor, recipient, EXPECTED[recipient].includes(donor)] as const),
);

describe("canDonateTo (red cells)", () => {
  it("covers all 64 donor/recipient pairs", () => {
    expect(pairs).toHaveLength(64);
  });

  it.each(pairs)("%s → %s is %s", (donor, recipient, expected) => {
    expect(canDonateTo(donor, recipient)).toBe(expected);
  });
});

describe("compatibleDonorsFor / compatibleRecipientsFor", () => {
  it("O- is the universal red-cell donor", () => {
    expect(compatibleRecipientsFor("O-").sort()).toEqual([...BLOOD_GROUPS].sort());
  });

  it("AB+ is the universal red-cell recipient", () => {
    expect(compatibleDonorsFor("AB+").sort()).toEqual([...BLOOD_GROUPS].sort());
  });

  it.each(BLOOD_GROUPS)("%s lists agree with canDonateTo", (group) => {
    expect(compatibleDonorsFor(group).sort()).toEqual(EXPECTED[group].sort());
    for (const recipient of compatibleRecipientsFor(group)) {
      expect(canDonateTo(group, recipient)).toBe(true);
    }
  });
});
