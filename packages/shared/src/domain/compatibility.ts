import { BLOOD_GROUPS, type BloodGroup } from "../constants/blood-groups";

/**
 * Red cell / whole blood compatibility: for each recipient, the donor groups they can
 * receive from (CLAUDE.md §8). Plasma follows different rules and must not use this.
 */
const RED_CELL_DONORS: Record<BloodGroup, readonly BloodGroup[]> = {
    "O-": ["O-"],
    "O+": ["O-", "O+"],
    "A-": ["O-", "A-"],
    "A+": ["O-", "O+", "A-", "A+"],
    "B-": ["O-", "B-"],
    "B+": ["O-", "O+", "B-", "B+"],
    "AB-": ["O-", "A-", "B-", "AB-"],
    "AB+": [...BLOOD_GROUPS],
};

/** Whether red cells from `donor` can be given to `recipient`. */
export function canDonateTo(donor: BloodGroup, recipient: BloodGroup): boolean {
    return RED_CELL_DONORS[recipient].includes(donor);
}

/** The groups `recipient` can receive red cells from, in `BLOOD_GROUPS` order. */
export function compatibleDonorsFor(recipient: BloodGroup): BloodGroup[] {
    return BLOOD_GROUPS.filter((donor) => canDonateTo(donor, recipient));
}

/** The groups `donor` can give red cells to, in `BLOOD_GROUPS` order. */
export function compatibleRecipientsFor(donor: BloodGroup): BloodGroup[] {
    return BLOOD_GROUPS.filter((recipient) => canDonateTo(donor, recipient));
}
