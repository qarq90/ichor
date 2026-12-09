import { Router } from "express";
import { contactMessageSchema } from "@haema/shared";
import { postContactMessage } from "../controllers/contact";
import { rateLimit } from "../middleware/rate-limit";
import { validate } from "../middleware/validate";

export const contactRouter = Router();

contactRouter.post(
    "/",
    rateLimit({ max: 5, windowMs: 10 * 60 * 1000 }),
    validate(contactMessageSchema),
    postContactMessage,
);
