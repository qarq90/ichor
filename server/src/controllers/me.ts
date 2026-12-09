import type { RequestHandler } from "express";
import { clerkUserId } from "../middleware/auth";
import { upsertFromClerk } from "../services/users";

/** GET /api/v1/me: the signed-in person's account, created on their first call. */
export const getMe: RequestHandler = async (req, res) => {
    const me = await upsertFromClerk(clerkUserId(req));
    res.json({ data: me });
};
