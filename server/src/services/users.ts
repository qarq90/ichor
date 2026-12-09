import { clerkClient } from "@clerk/express";
import { eq, schema } from "@haema/db";
import { db } from "../lib/db";

const { users } = schema;

/** What GET /me returns: the account, never phone numbers or anything medical. */
export type Me = {
    id: string;
    firstName: string;
    lastName: string | null;
    email: string | null;
    role: "user" | "admin";
};

/**
 * Creates the person's `users` row on their first signed-in call, and refreshes their name,
 * email and role from Clerk on later ones (CLAUDE.md §7). Clerk stays the source of truth
 * for sign-in; this row is what the rest of the database links to.
 */
export async function upsertFromClerk(clerkId: string): Promise<Me> {
    const account = await clerkClient.users.getUser(clerkId);
    const email =
        account.primaryEmailAddress?.emailAddress ?? account.emailAddresses[0]?.emailAddress ?? null;
    const values = {
        firstName: account.firstName?.trim() || email?.split("@")[0] || "",
        lastName: account.lastName?.trim() || null,
        email,
        // The role comes from Clerk's publicMetadata, never from anything the client sends.
        role: account.publicMetadata.role === "admin" ? ("admin" as const) : ("user" as const),
    };

    const [row] = await db
        .insert(users)
        .values({ clerkId, ...values })
        .onConflictDoUpdate({
            target: users.clerkId,
            set: { ...values, updatedAt: new Date() },
        })
        .returning({
            id: users.id,
            firstName: users.firstName,
            lastName: users.lastName,
            email: users.email,
            role: users.role,
        });

    if (!row) throw new Error("The users upsert returned no row.");
    return row;
}

/** The `users` row id for a Clerk user, creating the row if this is their first call. */
export async function userIdFor(clerkId: string): Promise<string> {
    const [row] = await db.select({ id: users.id }).from(users).where(eq(users.clerkId, clerkId));
    return row ? row.id : (await upsertFromClerk(clerkId)).id;
}
