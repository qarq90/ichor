import { Router } from "express";
import { availabilityInputSchema, donorProfileInputSchema, pushTokenInputSchema } from "@haema/shared";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import * as me from "../controllers/me";
import * as inbox from "../controllers/notifications";

export const meRouter = Router();

meRouter.use(requireAuth());
meRouter.get("/", me.getMe);
meRouter.put("/profile", validate(donorProfileInputSchema), me.putProfile);
meRouter.patch("/availability", validate(availabilityInputSchema), me.patchAvailability);

meRouter.get("/notifications", inbox.list);
meRouter.get("/notifications/unread-count", inbox.unread);
meRouter.post("/notifications/read-all", inbox.markAllRead);
meRouter.post("/notifications/:id/read", inbox.markRead);

meRouter.post("/push-tokens", validate(pushTokenInputSchema), inbox.registerPushToken);
meRouter.delete("/push-tokens/:token", inbox.removePushToken);

meRouter.get("/donations", inbox.donations);
