"use client";

import { useAuth } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/lib/api/use-api";

/** The signed-in person's Haema account (GET /me). */
export type Me = {
    id: string;
    firstName: string;
    lastName: string | null;
    email: string | null;
    role: "user" | "admin";
};

export const meKeys = {
    me: (clerkUserId: string | null | undefined) => ["me", "account", clerkUserId] as const,
};

/**
 * Asks the API for the signed-in account, which creates the `users` row on the first call
 * after signing up and refreshes it after every sign-in. Keyed by the Clerk user, so
 * switching accounts fetches again.
 */
export function useMe() {
    const { isSignedIn, userId } = useAuth();
    const api = useApi();
    return useQuery({
        queryKey: meKeys.me(userId),
        queryFn: () => api<Me>("/me"),
        enabled: !!isSignedIn,
        staleTime: Infinity,
    });
}
