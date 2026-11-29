import {
  APPOINTMENT_STATUSES,
  BLOOD_GROUPS,
  COMPONENTS,
  COMPONENT_LABELS,
  REQUEST_STATUSES,
  UNIT_STATUSES,
  URGENCIES,
  URGENCY_LABELS,
  type AppointmentStatus,
  type RequestStatus,
  type UnitStatus,
} from "@haema/shared";

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  pending: "Pending review",
  approved: "Approved",
  fulfilled: "Fulfilled",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

export const UNIT_STATUS_LABELS: Record<UnitStatus, string> = {
  available: "Available",
  reserved: "Reserved",
  issued: "Issued",
  expired: "Expired",
  discarded: "Discarded",
};

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  scheduled: "Scheduled",
  completed: "Donated",
  cancelled: "Cancelled",
  no_show: "No-show",
};

export const bloodGroupOptions = BLOOD_GROUPS.map((g) => ({ value: g, label: g }));
export const componentOptions = COMPONENTS.map((c) => ({ value: c, label: COMPONENT_LABELS[c] }));
export const unitStatusOptions = UNIT_STATUSES.map((s) => ({ value: s, label: UNIT_STATUS_LABELS[s] }));
export const requestStatusOptions = REQUEST_STATUSES.map((s) => ({ value: s, label: REQUEST_STATUS_LABELS[s] }));
export const urgencyOptions = URGENCIES.map((u) => ({ value: u, label: URGENCY_LABELS[u] }));
export const appointmentStatusOptions = APPOINTMENT_STATUSES.map((s) => ({ value: s, label: APPOINTMENT_STATUS_LABELS[s] }));
