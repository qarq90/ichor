import { Router } from "express";
import {
  addInventorySchema,
  discardInventorySchema,
  issueInventorySchema,
  recordDonationSchema,
  reserveUnitsSchema,
  reviewRequestSchema,
  setAppointmentStatusSchema,
} from "@haema/shared";
import { requireAuth, requireRole } from "../middleware/auth";
import { validate } from "../middleware/validate";
import * as admin from "../controllers/admin";

// Server-side guard for every admin route; the admin web app's edge check is in addition (CLAUDE.md §7).
export const adminRouter = Router();
adminRouter.use(requireAuth(), requireRole("admin"));

adminRouter.get("/dashboard", admin.dashboard);

adminRouter.get("/inventory", admin.listInventory);
adminRouter.post("/inventory", validate(addInventorySchema), admin.addInventory);
adminRouter.post("/inventory/issue", validate(issueInventorySchema), admin.issueInventory);
adminRouter.post("/inventory/discard", validate(discardInventorySchema), admin.discardInventory);

adminRouter.get("/requests", admin.listRequests);
adminRouter.get("/requests/:id", admin.getRequest);
adminRouter.post("/requests/:id/review", validate(reviewRequestSchema), admin.reviewRequest);
adminRouter.post("/requests/:id/reserve", validate(reserveUnitsSchema), admin.reserveUnits);
adminRouter.post("/requests/:id/release", admin.releaseUnits);
adminRouter.post("/requests/:id/fulfil", admin.fulfilRequest);

adminRouter.post("/donations", validate(recordDonationSchema), admin.recordDonation);

adminRouter.get("/appointments", admin.listAppointments);
adminRouter.post("/appointments/:id/status", validate(setAppointmentStatusSchema), admin.setAppointmentStatus);

adminRouter.get("/donors", admin.listDonors);
