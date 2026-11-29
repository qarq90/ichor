import type { RequestHandler } from "express";
import type { AvailabilityInput, DonorProfileInput } from "@haema/shared";
import { currentUser } from "../middleware/auth";
import * as users from "../services/users";

export const getMe: RequestHandler = async (_req, res) => {
  res.json({ data: await users.getMe(currentUser(res)) });
};

export const putProfile: RequestHandler = async (req, res) => {
  res.json({ data: await users.upsertProfile(currentUser(res), req.body as DonorProfileInput) });
};

export const patchAvailability: RequestHandler = async (req, res) => {
  res.json({ data: await users.setAvailability(currentUser(res), req.body as AvailabilityInput) });
};
