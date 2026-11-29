import express, { Router } from "express";
import rateLimit from "express-rate-limit";
import { ALLOWED_DOCUMENT_TYPES, MAX_DOCUMENT_BYTES, createBloodRequestSchema } from "@haema/shared";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import * as requests from "../controllers/requests";

// Per signed-in user where possible (CLAUDE.md §13), falling back to IP.
const perUser = (limit: number, windowMinutes: number) =>
  rateLimit({
    windowMs: windowMinutes * 60_000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    keyGenerator: (req, res) => (res.locals.user as { id?: string } | undefined)?.id ?? req.ip ?? "unknown",
    message: { error: { code: "RATE_LIMITED", message: "Too many requests; try again later" } },
  });

export const requestsRouter = Router();
requestsRouter.use(requireAuth());

requestsRouter.post("/", perUser(10, 60), validate(createBloodRequestSchema), requests.create);
requestsRouter.get("/mine", requests.listMine);
requestsRouter.get("/feed", requests.feed);
requestsRouter.get("/:id", requests.detail);
requestsRouter.post("/:id/cancel", requests.cancel);

// Raw file body (Content-Type = the file's type): no multipart parser needed.
requestsRouter.put(
  "/:id/document",
  perUser(20, 60),
  express.raw({ type: [...ALLOWED_DOCUMENT_TYPES], limit: MAX_DOCUMENT_BYTES }),
  requests.uploadDocument,
);
requestsRouter.get("/:id/document", requests.downloadDocument);

requestsRouter.post("/:id/responses", perUser(60, 60), requests.respond);
requestsRouter.delete("/:id/responses/mine", requests.withdraw);
