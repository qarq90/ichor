import type { DisplaySettings } from "@haema/shared";

/** Used until the user picks something else (spec §3.3). */
export const DEFAULT_DISPLAY_SETTINGS: DisplaySettings = {
    theme: "system",
    textSize: "100",
    dateFormat: "d_mmm_yyyy",
    timeFormat: "12h",
};

export const THEME_OPTIONS = [
    { value: "system", label: "System", description: "Matches your device" },
    { value: "light", label: "Light", description: "Dark text on a light page" },
    { value: "dark", label: "Dark", description: "Light text on a dark page" },
    { value: "contrast", label: "High contrast", description: "Strongest text and borders" },
] as const satisfies readonly { value: DisplaySettings["theme"]; label: string; description: string }[];

export const TEXT_SIZE_OPTIONS = [
    { value: "100", label: "100%" },
    { value: "112.5", label: "112.5%" },
    { value: "125", label: "125%" },
] as const satisfies readonly { value: DisplaySettings["textSize"]; label: string }[];

export const DATE_FORMAT_OPTIONS = [
    { value: "d_mmm_yyyy", label: "Day, month name, year" },
    { value: "dd_mm_yyyy", label: "Day/month/year" },
    { value: "iso", label: "Year-month-day" },
] as const satisfies readonly { value: DisplaySettings["dateFormat"]; label: string }[];

export const TIME_FORMAT_OPTIONS = [
    { value: "12h", label: "12-hour" },
    { value: "24h", label: "24-hour" },
] as const satisfies readonly { value: DisplaySettings["timeFormat"]; label: string }[];
