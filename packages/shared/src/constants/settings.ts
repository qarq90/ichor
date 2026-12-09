import type { DisplaySettings, NotificationSettings, PrivacySettings } from "../schemas/settings";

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

/*
 * Every account starts with these (Profile and Settings spec §3). The server writes them
 * when it creates a user's settings row; the web shows them until the saved ones load.
 */
export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
    alerts: {
        critical_requests: true,
        other_requests: true,
        my_request_updates: true,
        appointment_reminders: true,
        can_donate_again: true,
    },
    radiusKm: DEFAULT_ALERT_RADIUS_KM,
    quietHours: {
        enabled: false,
        from: "22:00",
        to: "07:00",
        days: [...WEEKDAYS],
    },
};

/** The donor's number stays private until they choose otherwise (D9). */
export const DEFAULT_PRIVACY_SETTINGS: PrivacySettings = { contactSharing: "private" };

export const DEFAULT_DISPLAY_SETTINGS: DisplaySettings = {
    theme: "system",
    textSize: "100",
    dateFormat: "d_mmm_yyyy",
    timeFormat: "12h",
};
