import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as banks from "../controllers/blood-banks";
import * as appointments from "../controllers/appointments";

// Public: anyone can find blood and check stock before signing up.
export const bloodBanksRouter = Router();

bloodBanksRouter.use(
  rateLimit({
    windowMs: 60_000,
    limit: 120,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: { code: "RATE_LIMITED", message: "Too many requests; try again later" } },
  }),
);
bloodBanksRouter.get("/", banks.search);
bloodBanksRouter.get("/:id", banks.detail);
// Public: slot counts only, no donor information.
bloodBanksRouter.get("/:id/slots", appointments.slots);
