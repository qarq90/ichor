import type { RequestHandler } from "express";
import type { Availability, MyDetails } from "@haema/shared";
import { clerkUserId } from "../middleware/auth";
import { getProfile, saveAvailability, saveDetails } from "../services/profile";

/** GET /api/v1/me/profile */
export const getMyProfile: RequestHandler = async (req, res) => {
    res.json({ data: await getProfile(clerkUserId(req)) });
};

/** PUT /api/v1/me/profile/details (validated by myDetailsSchema). */
export const putMyDetails: RequestHandler = async (req, res) => {
    res.json({ data: await saveDetails(clerkUserId(req), req.body as MyDetails) });
};

/** PUT /api/v1/me/profile/availability (validated by availabilitySchema). */
export const putMyAvailability: RequestHandler = async (req, res) => {
    res.json({ data: await saveAvailability(clerkUserId(req), req.body as Availability) });
};
