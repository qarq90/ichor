import { Router } from "express";
import { meRouter } from "./me";
import { requestsRouter } from "./requests";
import { bloodBanksRouter } from "./blood-banks";
import { appointmentsRouter } from "./appointments";
import { adminRouter } from "./admin";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => {
  res.json({ data: { ok: true } });
});

apiRouter.use("/me", meRouter);
apiRouter.use("/requests", requestsRouter);
apiRouter.use("/blood-banks", bloodBanksRouter);
apiRouter.use("/appointments", appointmentsRouter);
apiRouter.use("/admin", adminRouter);
