"use client";

import { DEFAULT_DISPLAY_SETTINGS } from "@/data/display";
import { formatDate, formatTime } from "@/lib/format";
import { useDisplaySettings } from "./use-display-settings";

/** Formats dates and times the way this person chose in Settings → Display. */
export function useFormatDate() {
    const display = useDisplaySettings() ?? DEFAULT_DISPLAY_SETTINGS;
    return {
        /** A calendar day, given as YYYY-MM-DD. */
        day: (iso: string) => formatDate(new Date(`${iso}T00:00:00`), display.dateFormat),
        /** The day of an ISO timestamp. */
        dateOf: (iso: string) => formatDate(new Date(iso), display.dateFormat),
        /** A moment, given as an ISO timestamp. */
        moment: (iso: string) => {
            const at = new Date(iso);
            return `${formatDate(at, display.dateFormat)}, ${formatTime(at, display.timeFormat)}`;
        },
    };
}
