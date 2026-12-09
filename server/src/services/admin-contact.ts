import type { ContactMessageStatus, ContactTopic } from "@haema/shared";
import { desc, eq, schema, sql } from "@haema/db";
import { AppError } from "../lib/app-error";
import { db } from "../lib/db";
import { userIdFor } from "./users";

const { auditLogs, contactMessages } = schema;

export const CONTACT_PAGE_SIZE = 25;

export type ContactMessageRow = {
    id: string;
    reference: string;
    name: string;
    email: string;
    topic: ContactTopic;
    subject: string;
    message: string;
    status: ContactMessageStatus;
    fromAccount: boolean;
    receivedAt: string;
};

/** The short code the sender was shown, from the message id (matches the Contact page). */
function referenceFor(id: string): string {
    return id.slice(0, 8).toUpperCase();
}

/** Messages sent from the Contact page, newest first, optionally one status only. */
export async function listContactMessages(
    status: ContactMessageStatus | undefined,
    page: number,
): Promise<{ items: ContactMessageRow[]; page: number; totalPages: number; counts: Record<ContactMessageStatus, number> }> {
    const where = status ? eq(contactMessages.status, status) : undefined;
    const countRows = await db
        .select({ status: contactMessages.status, n: sql<number>`count(*)::int` })
        .from(contactMessages)
        .groupBy(contactMessages.status);
    const counts = { new: 0, in_progress: 0, closed: 0 };
    for (const r of countRows) counts[r.status] = r.n;
    const total = status ? counts[status] : counts.new + counts.in_progress + counts.closed;
    const totalPages = Math.max(1, Math.ceil(total / CONTACT_PAGE_SIZE));
    const current = Math.min(Math.max(1, page), totalPages);

    const rows = await db
        .select()
        .from(contactMessages)
        .where(where)
        .orderBy(desc(contactMessages.createdAt))
        .limit(CONTACT_PAGE_SIZE)
        .offset((current - 1) * CONTACT_PAGE_SIZE);

    return {
        items: rows.map((r) => ({
            id: r.id,
            reference: referenceFor(r.id),
            name: r.name,
            email: r.email,
            topic: r.topic,
            subject: r.subject,
            message: r.message,
            status: r.status,
            fromAccount: r.userId !== null,
            receivedAt: r.createdAt.toISOString(),
        })),
        page: current,
        totalPages,
        counts,
    };
}

/** Moves a message to new, in progress or closed, and records who did it. */
export async function setContactMessageStatus(
    actorClerkId: string,
    id: string,
    status: ContactMessageStatus,
): Promise<{ id: string; status: ContactMessageStatus }> {
    const actorId = await userIdFor(actorClerkId);
    const [before] = await db
        .select({ status: contactMessages.status })
        .from(contactMessages)
        .where(eq(contactMessages.id, id));
    if (!before) throw new AppError(404, "not_found", "That message doesn't exist.");
    if (before.status === status) return { id, status };
    // One batch, so the change and its audit entry land together.
    await db.batch([
        db.update(contactMessages).set({ status, updatedAt: new Date() }).where(eq(contactMessages.id, id)),
        db.insert(auditLogs).values({
            actorId,
            action: "contact_message.status",
            entityType: "contact_message",
            entityId: id,
            field: "status",
            before: before.status,
            after: status,
        }),
    ]);
    return { id, status };
}
