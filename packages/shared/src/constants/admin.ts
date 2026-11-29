/** Every admin write is recorded under one of these (CLAUDE.md §13). */
export const AUDIT_ACTIONS = [
  "inventory.add",
  "inventory.issue",
  "inventory.discard",
  "request.approve",
  "request.reject",
  "request.reserve",
  "request.release",
  "request.fulfil",
  "donation.record",
  "appointment.status",
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export const DONATION_VOLUMES_ML = [350, 450] as const;

/** Statuses an admin can set directly; "completed" only comes from recording a donation. */
export const ADMIN_APPOINTMENT_STATUSES = ["no_show", "cancelled"] as const;
