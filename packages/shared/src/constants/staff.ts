import type { StaffNotificationSettings } from "../schemas/staff";

/*
 * Blood bank staff alerts (staff settings spec §2, docs/specs/admin-staff-settings.md).
 * In-app is the only working channel for now; email and SMS wait for a provider (Q3).
 */

export const STAFF_ALERT_CLASSES = [
    "critical_requests",
    "critical_stock",
    "low_stock",
    "units_expiring",
    "new_requests",
    "request_updates",
    "appointments",
] as const;

export type StaffAlertClass = (typeof STAFF_ALERT_CLASSES)[number];

/** These can never be muted (spec Q2): critical-urgency requests and zero stock. */
export const SAFETY_CRITICAL_ALERTS = ["critical_requests", "critical_stock"] as const satisfies readonly StaffAlertClass[];

export const STAFF_DIGEST_MODES = ["instant", "daily"] as const;

export const CONTACT_MESSAGE_STATUSES = ["new", "in_progress", "closed"] as const;

export type ContactMessageStatus = (typeof CONTACT_MESSAGE_STATUSES)[number];

export const DEFAULT_STAFF_NOTIFICATION_SETTINGS: StaffNotificationSettings = {
    inApp: {
        critical_requests: true,
        critical_stock: true,
        low_stock: true,
        units_expiring: true,
        new_requests: true,
        request_updates: true,
        appointments: true,
    },
    quietHours: { enabled: false, from: "22:00", to: "06:00", days: ["mon", "tue", "wed", "thu", "fri"] },
    digest: { mode: "instant", time: "08:00" },
};
