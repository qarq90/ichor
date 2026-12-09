import { z } from "zod";
import { CONTACT_MESSAGE_MAX, CONTACT_MESSAGE_MIN, CONTACT_SUBJECT_MAX, CONTACT_TOPICS } from "../constants/contact";

/**
 * A message from the Contact page. Name and email are only asked of people who aren't
 * signed in; for everyone else the server takes them from the account.
 */
export const contactMessageSchema = z.object({
    topic: z.enum(CONTACT_TOPICS, { error: "Choose a topic" }),
    subject: z
        .string()
        .trim()
        .min(3, { error: "Add a short subject" })
        .max(CONTACT_SUBJECT_MAX, { error: `At most ${CONTACT_SUBJECT_MAX} characters` }),
    message: z
        .string()
        .trim()
        .min(CONTACT_MESSAGE_MIN, { error: `Tell us a little more (at least ${CONTACT_MESSAGE_MIN} characters)` })
        .max(CONTACT_MESSAGE_MAX, { error: `At most ${CONTACT_MESSAGE_MAX} characters` }),
    name: z.string().trim().min(1, { error: "Add your name" }).max(80).optional(),
    email: z.email({ error: "Enter a valid email" }).max(254).optional(),
});

export type ContactMessageInput = z.infer<typeof contactMessageSchema>;

/** The same form for someone who isn't signed in: name and email are needed to reply. */
export const guestContactMessageSchema = contactMessageSchema.extend({
    name: z.string({ error: "Add your name" }).trim().min(1, { error: "Add your name" }).max(80),
    email: z.email({ error: "Enter your email so we can reply" }).max(254),
});
