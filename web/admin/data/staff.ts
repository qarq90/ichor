import type { ContactMessageStatus, ContactTopic, StaffAlertClass } from "@haema/shared";

/** How each staff alert class reads in Settings → Notifications (staff spec §2.1). */
export const STAFF_ALERT_COPY: Record<StaffAlertClass, { label: string; description: string }> = {
    critical_requests: {
        label: "Critical requests",
        description: "A blood request marked critical for your bank.",
    },
    critical_stock: {
        label: "Critical stock",
        description: "No available units left of a blood group at your bank.",
    },
    low_stock: {
        label: "Low stock",
        description: "Available units of a group fall below your bank's threshold.",
    },
    units_expiring: {
        label: "Units expiring",
        description: "Units reach your bank's expiry window.",
    },
    new_requests: {
        label: "New requests",
        description: "Normal and urgent blood requests for your bank.",
    },
    request_updates: {
        label: "Request updates",
        description: "A request you acted on changes status.",
    },
    appointments: {
        label: "Appointments",
        description: "Today's appointments and changes to them.",
    },
};

/** What a sender picked on the users Contact page (kept in step with web/users/data/contact.ts). */
export const CONTACT_TOPIC_LABELS: Record<ContactTopic, string> = {
    account: "Account",
    donating: "Donating",
    requests: "Blood requests",
    blood_banks: "Blood banks",
    privacy: "Privacy",
    bug: "Something's broken",
    other: "Something else",
};

export const CONTACT_STATUS_LABELS: Record<ContactMessageStatus, string> = {
    new: "New",
    in_progress: "In progress",
    closed: "Closed",
};

/** Audit actions as people read them in Settings → Security. Unknown ones show their code. */
export const AUDIT_ACTION_LABELS: Record<string, string> = {
    "contact_message.status": "Changed a contact message's status",
    "donor.view": "Opened a donor record",
    "settings.staff_notifications": "Changed notification settings",
    "settings.contact_sharing.private": "Stopped sharing your phone number",
    "settings.contact_sharing.share_phone": "Started sharing your phone number",
    "donor_profile.create": "Added your donor details",
    "donor_profile.update": "Updated your donor details",
    "health_questionnaire.submit": "Took the donor health check",
};

export const WEEKDAY_LABELS = {
    mon: "Mon",
    tue: "Tue",
    wed: "Wed",
    thu: "Thu",
    fri: "Fri",
    sat: "Sat",
    sun: "Sun",
} as const;
