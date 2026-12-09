import type { RequestHandler } from "express";
import type { DisplaySettings, NotificationSettings, PrivacySettings } from "@haema/shared";
import { clerkUserId } from "../middleware/auth";
import * as settings from "../services/settings";

/** GET /api/v1/me/settings/notifications */
export const getMyNotificationSettings: RequestHandler = async (req, res) => {
    res.json({ data: await settings.getNotificationSettings(clerkUserId(req)) });
};

/** PUT /api/v1/me/settings/notifications (validated by notificationSettingsSchema). */
export const putMyNotificationSettings: RequestHandler = async (req, res) => {
    res.json({ data: await settings.saveNotificationSettings(clerkUserId(req), req.body as NotificationSettings) });
};

/** GET /api/v1/me/settings/privacy */
export const getMyPrivacySettings: RequestHandler = async (req, res) => {
    res.json({ data: await settings.getPrivacySettings(clerkUserId(req)) });
};

/** PUT /api/v1/me/settings/privacy (validated by privacySettingsSchema). */
export const putMyPrivacySettings: RequestHandler = async (req, res) => {
    res.json({ data: await settings.savePrivacySettings(clerkUserId(req), req.body as PrivacySettings) });
};

/** GET /api/v1/me/settings/display: null until the account has display choices. */
export const getMyDisplaySettings: RequestHandler = async (req, res) => {
    res.json({ data: await settings.getDisplaySettings(clerkUserId(req)) });
};

/** PUT /api/v1/me/settings/display (validated by displaySettingsSchema). */
export const putMyDisplaySettings: RequestHandler = async (req, res) => {
    res.json({ data: await settings.saveDisplaySettings(clerkUserId(req), req.body as DisplaySettings) });
};
