"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import type { DisplaySettings } from "@haema/shared";
import { useApi } from "@/lib/api/use-api";
import { readDisplaySettings, saveDisplaySettings, subscribeDisplaySettings } from "@/lib/display-preferences";

/**
 * Keeps display settings in step with the account. They still live on the device first, so
 * they apply before the page paints; this only copies them across. Renders nothing.
 *
 * - On sign-in, the account's choices win. An account with none yet takes this device's.
 * - Every later change here (Display page or the sidebar theme switch) is sent up.
 */
export function DisplaySync() {
    const { userId } = useAuth();
    const api = useApi();
    const remote = useQuery({
        queryKey: ["me", "settings", "display", userId],
        queryFn: () => api<DisplaySettings | null>("/me/settings/display"),
        enabled: !!userId,
        staleTime: Infinity,
        retry: false,
    });
    // What the account last had, so a change we just pulled down isn't sent straight back.
    const synced = useRef<string | null>(null);

    // Read in effects only: React Compiler keeps the latest api without listing it.
    const push = useRef(api);
    useEffect(() => {
        push.current = api;
    }, [api]);

    useEffect(() => {
        if (!remote.isSuccess) return;
        const local = readDisplaySettings();
        if (remote.data) {
            synced.current = JSON.stringify(remote.data);
            if (JSON.stringify(local) !== synced.current) saveDisplaySettings(remote.data);
        } else {
            synced.current = JSON.stringify(local);
            void push.current("/me/settings/display", { method: "PUT", body: synced.current }).catch(() => {
                synced.current = null;
            });
        }
    }, [remote.isSuccess, remote.data]);

    useEffect(() => {
        if (!userId || !remote.isSuccess) return;
        return subscribeDisplaySettings(() => {
            const next = JSON.stringify(readDisplaySettings());
            if (next === synced.current) return;
            synced.current = next;
            // Saved on the device already; the account catches up next time if this fails.
            void push.current("/me/settings/display", { method: "PUT", body: next }).catch(() => {
                synced.current = null;
            });
        });
    }, [userId, remote.isSuccess]);

    return null;
}
