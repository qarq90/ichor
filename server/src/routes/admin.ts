import { Router } from "express";
import { contactMessageStatusSchema, staffNotificationSettingsSchema } from "@haema/shared";
import {
    getAdminMe,
    getContactMessages,
    getDonorRecord,
    getDonors,
    getMyAudit,
    getMyStaffNotifications,
    patchContactMessage,
    putMyStaffNotifications,
} from "../controllers/admin";
import { requireAuth, requireRole } from "../middleware/auth";
import { validate } from "../middleware/validate";

/** Everything under /api/v1/admin is for admins only, checked against Clerk on each call (CLAUDE.md §7). */
export const adminRouter = Router();

adminRouter.use(requireAuth(), requireRole("admin"));

adminRouter.get("/me", getAdminMe);
adminRouter.get("/contact-messages", getContactMessages);
adminRouter.patch("/contact-messages/:id", validate(contactMessageStatusSchema), patchContactMessage);
adminRouter.get("/donors", getDonors);
adminRouter.get("/donors/:id", getDonorRecord);
adminRouter.get("/settings/notifications", getMyStaffNotifications);
adminRouter.put("/settings/notifications", validate(staffNotificationSettingsSchema), putMyStaffNotifications);
adminRouter.get("/audit", getMyAudit);
