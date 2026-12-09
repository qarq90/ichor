import type { RequestHandler } from "express";
import type { HealthAnswersInput } from "@haema/shared";
import { clerkUserId } from "../middleware/auth";
import { getHealthCheck, saveHealthCheck } from "../services/health";

/** GET /api/v1/me/health-questionnaire: the latest answers and result, or null. */
export const getMyHealthCheck: RequestHandler = async (req, res) => {
    res.json({ data: await getHealthCheck(clerkUserId(req)) });
};

/** PUT /api/v1/me/health-questionnaire: save new answers (validated by healthAnswersSchema). */
export const putMyHealthCheck: RequestHandler = async (req, res) => {
    const { version, answers } = req.body as HealthAnswersInput;
    res.json({ data: await saveHealthCheck(clerkUserId(req), version, answers) });
};
