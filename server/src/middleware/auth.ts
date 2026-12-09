import { getAuth } from "@clerk/express";
import type { RequestHandler } from "express";
import { AppError } from "../lib/app-error";

/**
 * Lets the request through only with a valid Clerk session token (Authorization: Bearer).
 * Answers 401 rather than redirecting, since the API is called by apps, not visited.
 */
export function requireAuth(): RequestHandler {
    return (req, _res, next) => {
        const { userId } = getAuth(req);
        if (!userId) {
            next(new AppError(401, "unauthenticated", "Sign in to continue."));
            return;
        }
        next();
    };
}

/** The signed-in person's Clerk id; only call after requireAuth(). */
export function clerkUserId(req: Parameters<RequestHandler>[0]): string {
    const { userId } = getAuth(req);
    if (!userId) throw new AppError(401, "unauthenticated", "Sign in to continue.");
    return userId;
}
