/** Labels for the alert types in Settings → Notifications (spec §3.1). */
export const ALERT_TYPE_COPY = {
    critical_requests: {
        label: "Critical requests near me",
        description: "When a patient nearby urgently needs your blood group.",
    },
    other_requests: {
        label: "Other requests near me",
        description: "Non-urgent requests that match your blood group.",
    },
    my_request_updates: {
        label: "Updates on my requests",
        description: "When a request is approved, donors respond, or the blood is ready.",
    },
    appointment_reminders: {
        label: "Appointment reminders",
        description: "Before a donation appointment you've booked.",
    },
    can_donate_again: {
        label: "You can donate again",
        description: "When enough time has passed since your last donation.",
    },
} as const;

export const WEEKDAY_LABELS = {
    mon: "Mon",
    tue: "Tue",
    wed: "Wed",
    thu: "Thu",
    fri: "Fri",
    sat: "Sat",
    sun: "Sun",
} as const;

/** What the form shows before the saved settings load; the server starts accounts on the same. */
export { DEFAULT_NOTIFICATION_SETTINGS } from "@haema/shared";
