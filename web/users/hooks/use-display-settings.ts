"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { DisplaySettings } from "@haema/shared";
import { readDisplaySettings, subscribeDisplaySettings } from "@/lib/display-preferences";

// A string snapshot, so React sees the same value until the settings really change.
const getSnapshot = () => JSON.stringify(readDisplaySettings());
const getServerSnapshot = () => null;

/** The saved display settings, or null on the server and before hydration. */
export function useDisplaySettings(): DisplaySettings | null {
    const snapshot = useSyncExternalStore(subscribeDisplaySettings, getSnapshot, getServerSnapshot);
    return useMemo(() => (snapshot ? (JSON.parse(snapshot) as DisplaySettings) : null), [snapshot]);
}
