import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError } from "../lib/app-error";

export const notFound: RequestHandler = (_req, _res, next) => {
  next(new AppError(404, "NOT_FOUND", "Route not found"));
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: { code: err.code, message: err.message, details: err.details },
    });
    return;
  }
  // body-parser errors (express.json / express.raw) carry a `type` and an HTTP status.
  const parserType = (err as { type?: unknown }).type;
  if (parserType === "entity.too.large") {
    res.status(413).json({ error: { code: "PAYLOAD_TOO_LARGE", message: "Upload is too large" } });
    return;
  }
  if (parserType === "entity.parse.failed") {
    res.status(400).json({ error: { code: "INVALID_JSON", message: "Request body is not valid JSON" } });
    return;
  }
  // Log only the message: errors may carry request bodies with health data.
  console.error("Unhandled error:", err instanceof Error ? err.message : "unknown");
  res.status(500).json({ error: { code: "INTERNAL", message: "Something went wrong" } });
};
