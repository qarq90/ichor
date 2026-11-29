import { BLOOD_GROUPS, type BloodGroup } from "../constants/blood-groups";
import type { Component } from "../constants/requests";

// Red cell / whole blood: recipient → groups it can receive from (CLAUDE.md §8).
// Never reuse this table for plasma — plasma compatibility is reversed.
const RED_CELL_DONORS_FOR: Record<BloodGroup, readonly BloodGroup[]> = {
  "O-": ["O-"],
  "O+": ["O-", "O+"],
  "A-": ["O-", "A-"],
  "A+": ["O-", "O+", "A-", "A+"],
  "B-": ["O-", "B-"],
  "B+": ["O-", "O+", "B-", "B+"],
  "AB-": ["O-", "A-", "B-", "AB-"],
  "AB+": BLOOD_GROUPS,
};

export function canDonateTo(donor: BloodGroup, recipient: BloodGroup): boolean {
  return RED_CELL_DONORS_FOR[recipient].includes(donor);
}

export function compatibleDonorsFor(recipient: BloodGroup): BloodGroup[] {
  return [...RED_CELL_DONORS_FOR[recipient]];
}

export function compatibleRecipientsFor(donor: BloodGroup): BloodGroup[] {
  return BLOOD_GROUPS.filter((recipient) => canDonateTo(donor, recipient));
}

const abo = (group: BloodGroup) => group.replace(/[+-]$/, "") as "A" | "B" | "AB" | "O";

/**
 * Plasma: the donor's plasma must not carry antibodies against the recipient's ABO antigens,
 * so AB is the universal plasma donor and O plasma suits only O. Rh does not apply to plasma.
 */
export function canDonatePlasmaTo(donor: BloodGroup, recipient: BloodGroup): boolean {
  const d = abo(donor);
  const r = abo(recipient);
  return d === "AB" || d === r || r === "O";
}

/** Picks the right rule for the requested component. Platelets follow red-cell rules in MVP. */
export function canDonateComponentTo(donor: BloodGroup, recipient: BloodGroup, component: Component): boolean {
  return component === "ffp" ? canDonatePlasmaTo(donor, recipient) : canDonateTo(donor, recipient);
}

export function compatibleRecipientsForComponent(donor: BloodGroup, component: Component): BloodGroup[] {
  return BLOOD_GROUPS.filter((recipient) => canDonateComponentTo(donor, recipient, component));
}

/** Donor groups that can give this component to the recipient (used to target request alerts). */
export function compatibleDonorsForComponent(recipient: BloodGroup, component: Component): BloodGroup[] {
  return BLOOD_GROUPS.filter((donor) => canDonateComponentTo(donor, recipient, component));
}
