/** Blood components a donation is split into (shelf lives in CLAUDE.md §8). */
export const BLOOD_COMPONENTS = ["whole_blood", "packed_rbc", "platelets", "fresh_frozen_plasma"] as const;

export type BloodComponent = (typeof BLOOD_COMPONENTS)[number];

export const BLOOD_COMPONENT_LABELS: Record<BloodComponent, string> = {
    whole_blood: "Whole blood",
    packed_rbc: "Packed red cells",
    platelets: "Platelets",
    fresh_frozen_plasma: "Plasma",
};

/** A blood request's lifecycle (CLAUDE.md §8). */
export const REQUEST_STATUSES = ["pending", "approved", "fulfilled", "rejected", "cancelled"] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
    pending: "Waiting for review",
    approved: "Approved",
    fulfilled: "Fulfilled",
    rejected: "Rejected",
    cancelled: "Cancelled",
};
