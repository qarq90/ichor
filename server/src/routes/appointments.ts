import { Router } from "express";
import rateLimit from "express-rate-limit";
import { createAppointmentSchema } from "@haema/shared";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import * as appointments from "../controllers/appointments";

export const appointmentsRouter = Router();
appointmentsRouter.use(requireAuth());

appointmentsRouter.post(
  "/",
  rateLimit({
    windowMs: 60 * 60_000,
    limit: 20,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    keyGenerator: (req, res) => (res.locals.user as { id?: string } | undefined)?.id ?? req.ip ?? "unknown",
    message: { error: { code: "RATE_LIMITED", message: "Too many requests; try again later" } },
  }),
  validate(createAppointmentSchema),
  appointments.book,
);
appointmentsRouter.get("/mine", appointments.listMine);
appointmentsRouter.post("/:id/cancel", appointments.cancel);
