"use client";

import { useCallback } from "react";
import { useAuth } from "@clerk/nextjs";
import { apiFetch } from "./client";

/** `apiFetch` with the signed-in user's token added. */
export function useApi() {
    const { getToken } = useAuth();
    return useCallback(
        async <T,>(path: string, init: RequestInit = {}) =>
            apiFetch<T>(path, { ...init, token: await getToken() }),
        [getToken],
    );
}
