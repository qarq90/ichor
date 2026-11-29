import type { RequestHandler } from "express";
import { z, type ZodType } from "zod";
import { AppError } from "../lib/app-error";

/** Replaces req.body with the parsed value, or responds 400 with field errors. */
export function validate(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      next(new AppError(400, "VALIDATION_ERROR", "Invalid request body", z.flattenError(result.error)));
      return;
    }
    req.body = result.data;
    next();
  };
}
