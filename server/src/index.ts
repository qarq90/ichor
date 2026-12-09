import "./lib/env";
import { clerkMiddleware } from "@clerk/express";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./lib/env";
import { errorHandler, notFound } from "./middleware/error-handler";
import { adminRouter } from "./routes/admin";
import { contactRouter } from "./routes/contact";
import { meRouter } from "./routes/me";

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGINS }));
app.use(express.json({ limit: "100kb" }));
// Reads the Clerk session token on every request; routes decide whether one is required.
app.use(clerkMiddleware());

app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});

app.use("/api/v1/me", meRouter);
app.use("/api/v1/contact", contactRouter);
app.use("/api/v1/admin", adminRouter);

app.use(notFound);
app.use(errorHandler);

app.listen(env.PORT, () => {
    console.log(`Server listening on http://localhost:${env.PORT}`);
});
