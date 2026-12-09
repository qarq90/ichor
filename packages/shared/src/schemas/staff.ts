import { z } from "zod";
import { WEEKDAYS } from "../constants/settings";
import {
    CONTACT_MESSAGE_STATUSES,
    SAFETY_CRITICAL_ALERTS,
    STAFF_ALERT_CLASSES,
    STAFF_DIGEST_MODES,
} from "../constants/staff";
import { BLOOD_GROUPS } from "../constants/blood-groups";

const localTime = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, { error: "Use HH:MM" });

/** Staff settings → Notifications (staff spec §2). The server rejects muting a safety-critical alert. */
export const staffNotificationSettingsSchema = z
    .object({
        inApp: z.record(z.enum(STAFF_ALERT_CLASSES), z.boolean()),
        quietHours: z.object({
            enabled: z.boolean(),
            from: localTime,
            to: localTime,
            days: z.array(z.enum(WEEKDAYS)),
        }),
        digest: z.object({ mode: z.enum(STAFF_DIGEST_MODES), time: localTime }),
    })
    .superRefine(({ inApp, quietHours }, ctx) => {
        for (const alert of SAFETY_CRITICAL_ALERTS) {
            if (!inApp[alert]) {
                ctx.addIssue({ code: "custom", path: ["inApp", alert], message: "This alert can't be muted" });
            }
        }
        if (!quietHours.enabled) return;
        if (quietHours.from === quietHours.to) {
            ctx.addIssue({ code: "custom", path: ["quietHours", "to"], message: "Pick a different end time" });
        }
        if (quietHours.days.length === 0) {
            ctx.addIssue({ code: "custom", path: ["quietHours", "days"], message: "Choose at least one day" });
        }
    });

export type StaffNotificationSettings = z.infer<typeof staffNotificationSettingsSchema>;

/** PATCH /admin/contact-messages/:id */
export const contactMessageStatusSchema = z.object({ status: z.enum(CONTACT_MESSAGE_STATUSES) });

/** GET /admin/donors query string. */
export const donorSearchSchema = z.object({
    q: z.string().trim().max(80).optional(),
    bloodGroup: z.enum(BLOOD_GROUPS).optional(),
    city: z.string().trim().max(80).optional(),
    page: z.coerce.number().int().min(1).max(1000).default(1),
});

export type DonorSearch = z.infer<typeof donorSearchSchema>;
