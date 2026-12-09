import { describe, expect, it } from "vitest";
import { DEFAULT_STAFF_NOTIFICATION_SETTINGS, SAFETY_CRITICAL_ALERTS } from "../constants/staff";
import { staffNotificationSettingsSchema } from "./staff";

const base = DEFAULT_STAFF_NOTIFICATION_SETTINGS;

describe("staffNotificationSettingsSchema", () => {
    it("accepts the defaults", () => {
        expect(staffNotificationSettingsSchema.safeParse(base).success).toBe(true);
    });

    it.each(SAFETY_CRITICAL_ALERTS)("rejects muting %s", (alert) => {
        const result = staffNotificationSettingsSchema.safeParse({ ...base, inApp: { ...base.inApp, [alert]: false } });
        expect(result.success).toBe(false);
    });

    it("allows muting an ordinary alert", () => {
        const result = staffNotificationSettingsSchema.safeParse({ ...base, inApp: { ...base.inApp, low_stock: false } });
        expect(result.success).toBe(true);
    });

    it("rejects quiet hours that start and end at the same time", () => {
        const quietHours = { ...base.quietHours, enabled: true, from: "22:00", to: "22:00" };
        expect(staffNotificationSettingsSchema.safeParse({ ...base, quietHours }).success).toBe(false);
    });

    it("rejects quiet hours with no days", () => {
        const quietHours = { ...base.quietHours, enabled: true, days: [] };
        expect(staffNotificationSettingsSchema.safeParse({ ...base, quietHours }).success).toBe(false);
    });

    it("allows quiet hours across midnight", () => {
        const quietHours = { ...base.quietHours, enabled: true, from: "22:00", to: "06:00" };
        expect(staffNotificationSettingsSchema.safeParse({ ...base, quietHours }).success).toBe(true);
    });
});
