import { describe, expect, it } from "vitest";
import { BLOOD_GROUPS, type BloodGroup } from "../constants/blood-groups";
import { canDonateComponentTo, canDonatePlasmaTo, canDonateTo } from "./compatibility";

// Recipient ABO → donor ABO groups whose plasma it can receive (Rh ignored).
const PLASMA_DONORS_FOR_ABO: Record<string, string[]> = {
  O: ["O", "A", "B", "AB"],
  A: ["A", "AB"],
  B: ["B", "AB"],
  AB: ["AB"],
};
const abo = (g: BloodGroup) => g.replace(/[+-]$/, "");

const pairs = BLOOD_GROUPS.flatMap((donor) =>
  BLOOD_GROUPS.map(
    (recipient) => [donor, recipient, PLASMA_DONORS_FOR_ABO[abo(recipient)]!.includes(abo(donor))] as const,
  ),
);

describe("canDonatePlasmaTo", () => {
  it.each(pairs)("%s plasma → %s is %s", (donor, recipient, expected) => {
    expect(canDonatePlasmaTo(donor, recipient)).toBe(expected);
  });

  it("AB is the universal plasma donor, unlike red cells", () => {
    expect(BLOOD_GROUPS.every((r) => canDonatePlasmaTo("AB-", r))).toBe(true);
    expect(canDonateTo("AB-", "O-")).toBe(false);
  });
});

describe("canDonateComponentTo", () => {
  it("uses plasma rules only for FFP", () => {
    expect(canDonateComponentTo("AB+", "O-", "ffp")).toBe(true);
    expect(canDonateComponentTo("AB+", "O-", "whole_blood")).toBe(false);
    expect(canDonateComponentTo("AB+", "O-", "packed_rbc")).toBe(false);
    expect(canDonateComponentTo("O-", "AB+", "platelets")).toBe(true);
  });
});
