import type { RequestHandler } from "express";
import { clerkUserId } from "../middleware/auth";
import { listDonations, listMyRequests } from "../services/history";

/** GET /api/v1/me/donations?page=N */
export const getMyDonations: RequestHandler = async (req, res) => {
    const page = Number.parseInt(String(req.query.page ?? "1"), 10);
    res.json({ data: await listDonations(clerkUserId(req), Number.isFinite(page) ? page : 1) });
};

/** GET /api/v1/me/requests */
export const getMyRequests: RequestHandler = async (req, res) => {
    res.json({ data: await listMyRequests(clerkUserId(req)) });
};
