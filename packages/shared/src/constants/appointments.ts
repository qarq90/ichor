export const APPOINTMENT_STATUSES = ["scheduled", "completed", "cancelled", "no_show"] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export const SLOT_MINUTES = 30;
/** Donors can book this many days ahead (including today). */
export const BOOKING_WINDOW_DAYS = 14;
/** A slot must start at least this long from now to be bookable. */
export const MIN_BOOKING_LEAD_MINUTES = 60;
export const DEFAULT_SLOT_CAPACITY = 4;
export const DEFAULT_DONATION_HOURS = { opens: "09:00", closes: "17:00" } as const;

/**
 * Slots are defined in India Standard Time. IST has no daylight saving, so a fixed
 * +05:30 offset is exact. Revisit (use a tz library) if banks outside India are added.
 */
export const APP_TIME_ZONE = "Asia/Kolkata";
export const APP_UTC_OFFSET_MINUTES = 330;
