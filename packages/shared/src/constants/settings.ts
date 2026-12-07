/** Distances a donor can choose for request alerts, in km. */
export const ALERT_RADII_KM = [5, 10, 25, 50] as const;
export const DEFAULT_ALERT_RADIUS_KM = 10;

/** Alert types a user can turn on or off, in display order. */
export const ALERT_TYPES = [
    "critical_requests",
    "other_requests",
    "my_request_updates",
    "appointment_reminders",
    "can_donate_again",
] as const;

export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

/** Who sees a donor's phone once a blood bank confirms them for a request. */
export const CONTACT_SHARING = ["private", "share_phone"] as const;

export const THEMES = ["system", "light", "dark", "contrast"] as const;
export const TEXT_SIZES = ["100", "112.5", "125"] as const;
export const DATE_FORMATS = ["d_mmm_yyyy", "dd_mm_yyyy", "iso"] as const;
export const TIME_FORMATS = ["12h", "24h"] as const;
