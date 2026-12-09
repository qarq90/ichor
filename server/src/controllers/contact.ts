import { getAuth } from "@clerk/express";
import type { RequestHandler } from "express";
import type { ContactMessageInput } from "@haema/shared";
import { sendContactMessage } from "../services/contact";

/** POST /api/v1/contact: open to everyone; signed-in senders are linked to their account. */
export const postContactMessage: RequestHandler = async (req, res) => {
    const { userId } = getAuth(req);
    res.status(201).json({ data: await sendContactMessage(userId ?? null, req.body as ContactMessageInput) });
};
