import { guestContactMessageSchema, type ContactMessageInput } from "@haema/shared";
import { eq, schema } from "@haema/db";
import { AppError } from "../lib/app-error";
import { db } from "../lib/db";
import { userIdFor } from "./users";

const { contactMessages, users } = schema;

/**
 * Stores a Contact message. Signed-in senders are named from their account; everyone else
 * must give a name and email so the team can reply. The text itself is never logged.
 */
export async function sendContactMessage(
    clerkId: string | null,
    input: ContactMessageInput,
): Promise<{ id: string; receivedAt: string }> {
    let userId: string | null = null;
    let name = input.name;
    let email = input.email;

    if (clerkId) {
        userId = await userIdFor(clerkId);
        const [user] = await db
            .select({ firstName: users.firstName, lastName: users.lastName, email: users.email })
            .from(users)
            .where(eq(users.id, userId));
        name = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || name;
        email = user?.email ?? email;
    }

    const guest = guestContactMessageSchema.safeParse({ ...input, name, email });
    if (!guest.success) {
        throw new AppError(400, "invalid_input", "Add your name and email so we can reply.",
            guest.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
        );
    }

    const [row] = await db
        .insert(contactMessages)
        .values({
            userId,
            name: guest.data.name,
            email: guest.data.email,
            topic: guest.data.topic,
            subject: guest.data.subject,
            message: guest.data.message,
        })
        .returning({ id: contactMessages.id, createdAt: contactMessages.createdAt });
    if (!row) throw new Error("Saving the contact message returned no row.");
    return { id: row.id, receivedAt: row.createdAt.toISOString() };
}
