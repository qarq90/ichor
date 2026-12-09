import { Router } from "express";
import {
    availabilitySchema,
    displaySettingsSchema,
    healthAnswersSchema,
    myDetailsSchema,
    notificationSettingsSchema,
    privacySettingsSchema,
} from "@haema/shared";
import { getMyHealthCheck, putMyHealthCheck } from "../controllers/health";
import { getMyEligibility } from "../controllers/eligibility";
import { getMyDonations, getMyRequests } from "../controllers/history";
import { getMe } from "../controllers/me";
import { getMyProfile, putMyAvailability, putMyDetails } from "../controllers/profile";
import {
    getMyDisplaySettings,
    getMyNotificationSettings,
    getMyPrivacySettings,
    putMyDisplaySettings,
    putMyNotificationSettings,
    putMyPrivacySettings,
} from "../controllers/settings";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";

export const meRouter = Router();

// Everything under /me is about the signed-in person only.
meRouter.use(requireAuth());

meRouter.get("/", getMe);
meRouter.get("/health-questionnaire", getMyHealthCheck);
meRouter.put("/health-questionnaire", validate(healthAnswersSchema), putMyHealthCheck);
meRouter.get("/profile", getMyProfile);
meRouter.put("/profile/details", validate(myDetailsSchema), putMyDetails);
meRouter.put("/profile/availability", validate(availabilitySchema), putMyAvailability);
meRouter.get("/eligibility", getMyEligibility);
meRouter.get("/settings/notifications", getMyNotificationSettings);
meRouter.put("/settings/notifications", validate(notificationSettingsSchema), putMyNotificationSettings);
meRouter.get("/settings/privacy", getMyPrivacySettings);
meRouter.put("/settings/privacy", validate(privacySettingsSchema), putMyPrivacySettings);
meRouter.get("/settings/display", getMyDisplaySettings);
meRouter.put("/settings/display", validate(displaySettingsSchema), putMyDisplaySettings);
meRouter.get("/donations", getMyDonations);
meRouter.get("/requests", getMyRequests);
