"use client";

import { useMe } from "@/lib/queries/me";

/**
 * Makes sure every signed-in person has a row in the database. It renders nothing: it
 * calls GET /me once a session starts, whether they just signed in, signed up, or came
 * back to an open tab.
 */
export function AccountSync() {
    useMe();
    return null;
}
