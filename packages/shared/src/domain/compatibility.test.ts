import { describe, expect, it } from "vitest";
import { BLOOD_GROUPS, type BloodGroup } from "../constants/blood-groups";
import { canDonateTo, compatibleDonorsFor, compatibleRecipientsFor } from "./compatibility";

// The table in CLAUDE.md §8, written out again so the test doesn't share the code's data.
const CAN_RECEIVE_FROM: Record<BloodGroup, BloodGroup[]> = {
    "O-": ["O-"],
    "O+": ["O-", "O+"],
    "A-": ["O-", "A-"],
    "A+": ["O-", "O+", "A-", "A+"],
    "B-": ["O-", "B-"],
    "B+": ["O-", "O+", "B-", "B+"],
    "AB-": ["O-", "A-", "B-", "AB-"],
    "AB+": ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
};

const PAIRS = BLOOD_GROUPS.flatMap((donor) =>
    BLOOD_GROUPS.map((recipient) => ({
        donor,
        recipient,
        expected: CAN_RECEIVE_FROM[recipient].includes(donor),
    })),
);

/** The same rule from first principles: a donor's antigens must all be on the recipient's cells. */
function antigens(group: BloodGroup): Set<string> {
    const abo = group.slice(0, -1);
    const set = new Set(abo === "O" ? [] : abo.split(""));
    if (group.endsWith("+")) set.add("D");
    return set;
}

describe("canDonateTo", () => {
    it("covers all 64 donor and recipient pairs", () => {
        expect(PAIRS).toHaveLength(64);
    });

    it.each(PAIRS)("$donor → $recipient is $expected", ({ donor, recipient, expected }) => {
        expect(canDonateTo(donor, recipient)).toBe(expected);
    });

    it.each(PAIRS)("$donor → $recipient agrees with the antigen rule", ({ donor, recipient }) => {
        const fits = [...antigens(donor)].every((a) => antigens(recipient).has(a));
        expect(canDonateTo(donor, recipient)).toBe(fits);
    });

    it("makes O- the universal red cell donor and AB+ the universal recipient", () => {
        expect(compatibleRecipientsFor("O-")).toEqual([...BLOOD_GROUPS]);
        expect(compatibleDonorsFor("AB+")).toEqual([...BLOOD_GROUPS]);
    });
});

describe("compatibleDonorsFor and compatibleRecipientsFor", () => {
    it.each(BLOOD_GROUPS)("agree with canDonateTo for %s", (group) => {
        expect(compatibleDonorsFor(group)).toEqual(
            BLOOD_GROUPS.filter((donor) => canDonateTo(donor, group)),
        );
        expect(compatibleRecipientsFor(group)).toEqual(
            BLOOD_GROUPS.filter((recipient) => canDonateTo(group, recipient)),
        );
    });
});
