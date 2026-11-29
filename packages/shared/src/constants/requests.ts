export const COMPONENTS = ["whole_blood", "packed_rbc", "platelets", "ffp"] as const;
export type Component = (typeof COMPONENTS)[number];

export const COMPONENT_LABELS: Record<Component, string> = {
  whole_blood: "Whole blood",
  packed_rbc: "Packed red cells",
  platelets: "Platelets",
  ffp: "Fresh frozen plasma",
};

export const URGENCIES = ["normal", "urgent", "critical"] as const;
export type Urgency = (typeof URGENCIES)[number];

export const URGENCY_LABELS: Record<Urgency, string> = {
  normal: "Normal",
  urgent: "Urgent",
  critical: "Critical",
};

export const REQUEST_STATUSES = ["pending", "approved", "fulfilled", "rejected", "cancelled"] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

/** Requests donors can still help with. */
export const OPEN_REQUEST_STATUSES = ["pending", "approved"] as const satisfies readonly RequestStatus[];

/** The requester may cancel only while the request is open (CLAUDE.md §8). */
export const CANCELLABLE_REQUEST_STATUSES = OPEN_REQUEST_STATUSES;

export const RESPONSE_STATUSES = ["offered", "withdrawn"] as const;
export type ResponseStatus = (typeof RESPONSE_STATUSES)[number];

export const MAX_UNITS_PER_REQUEST = 20;
