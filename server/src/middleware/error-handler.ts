import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError } from "../lib/app-error";

/** Unknown routes answer 404 in the API's error shape. */
export const notFound: RequestHandler = (req, res) => {
    res.status(404).json({ error: { code: "not_found", message: `No route for ${req.method} ${req.path}` } });
};

/** Every error ends here and leaves as { error: { code, message, details? } }. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            error: { code: err.code, message: err.message, details: err.details },
        });
        return;
    }
    // Log the name and message only: request bodies can hold personal and medical details.
    console.error(err instanceof Error ? `${err.name}: ${err.message}` : "Unknown error");
    res.status(500).json({ error: { code: "internal", message: "Something went wrong." } });
};
