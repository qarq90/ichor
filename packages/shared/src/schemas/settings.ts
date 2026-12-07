import { z } from "zod";
import {
    ALERT_RADII_KM,
    ALERT_TYPES,
    CONTACT_SHARING,
    DATE_FORMATS,
    TEXT_SIZES,
    THEMES,
    TIME_FORMATS,
    WEEKDAYS,
} from "../constants/settings";

const localTime = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, { error: "Use HH:MM" });

/** Settings → Notifications (spec §3.1). */
export const notificationSettingsSchema = z
    .object({
        alerts: z.record(z.enum(ALERT_TYPES), z.boolean()),
        radiusKm: z.literal(ALERT_RADII_KM, { error: "Choose a distance" }),
        quietHours: z.object({
            enabled: z.boolean(),
            from: localTime,
            to: localTime,
            days: z.array(z.enum(WEEKDAYS)),
        }),
    })
    .superRefine(({ quietHours }, ctx) => {
        if (!quietHours.enabled) return;
        if (quietHours.from === quietHours.to) {
            ctx.addIssue({ code: "custom", path: ["quietHours", "to"], message: "Pick a different end time" });
        }
        if (quietHours.days.length === 0) {
            ctx.addIssue({ code: "custom", path: ["quietHours", "days"], message: "Choose at least one day" });
        }
    });

export type NotificationSettings = z.infer<typeof notificationSettingsSchema>;

/** Settings → Privacy (spec §3.2). */
export const privacySettingsSchema = z.object({
    contactSharing: z.enum(CONTACT_SHARING),
});

export type PrivacySettings = z.infer<typeof privacySettingsSchema>;

/** Settings → Display (spec §3.3). */
export const displaySettingsSchema = z.object({
    theme: z.enum(THEMES),
    textSize: z.enum(TEXT_SIZES),
    dateFormat: z.enum(DATE_FORMATS),
    timeFormat: z.enum(TIME_FORMATS),
});

export type DisplaySettings = z.infer<typeof displaySettingsSchema>;
