import type { RequestHandler } from "express";
import type { z } from "zod";
import { AppError } from "../lib/app-error";

/**
 * Checks the JSON body against a schema from @haema/shared and replaces it with the parsed
 * value, so controllers only ever see valid input (CLAUDE.md §6).
 */
export function validate(schema: z.ZodType): RequestHandler {
    return (req, _res, next) => {
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
            // Paths and messages only: the values can be personal or medical.
            const details = parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message }));
            next(new AppError(400, "invalid_input", "Some answers need another look.", details));
            return;
        }
        req.body = parsed.data;
        next();
    };
}
