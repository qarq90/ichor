import type { RequestHandler } from "express";
import { AppError } from "../lib/app-error";

/**
 * A small in-memory limit per IP (CLAUDE.md §13). It resets when the server restarts and
 * isn't shared between instances; enough for one server until express-rate-limit is added.
 */
export function rateLimit({ max, windowMs }: { max: number; windowMs: number }): RequestHandler {
    const hits = new Map<string, number[]>();
    return (req, _res, next) => {
        const key = req.ip ?? "unknown";
        const now = Date.now();
        const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
        if (recent.length >= max) {
            next(new AppError(429, "rate_limited", "Too many messages. Try again in a few minutes."));
            return;
        }
        recent.push(now);
        hits.set(key, recent);
        // Forget idle IPs so the map doesn't grow without end.
        if (hits.size > 10_000) {
            for (const [k, times] of hits) if (times.every((t) => now - t >= windowMs)) hits.delete(k);
        }
        next();
    };
}
