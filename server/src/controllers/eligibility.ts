import type { RequestHandler } from "express";
import { clerkUserId } from "../middleware/auth";
import { getEligibility } from "../services/eligibility";

/** GET /api/v1/me/eligibility */
export const getMyEligibility: RequestHandler = async (req, res) => {
    res.json({ data: await getEligibility(clerkUserId(req)) });
};
