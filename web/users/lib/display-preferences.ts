import { displaySettingsSchema, type DisplaySettings } from "@haema/shared";
import { DEFAULT_DISPLAY_SETTINGS } from "@/data/display";

/*
 * Display settings live in localStorage so they apply before the first paint (see
 * THEME_SCRIPT in app/layout.tsx). Keep the keys and attribute names in step with it.
 * Signed-in users also get them saved to their account by DisplaySync.
 */
export const THEME_STORAGE_KEY = "haema-theme";
export const DISPLAY_STORAGE_KEY = "haema-display";

/** Fired on window whenever the saved settings change in this tab. */
const CHANGE_EVENT = "haema-display-change";


function safeGet(key: string): string | null {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function safeSet(key: string, value: string | null) {
    try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
    } catch {
        // Storage can be blocked (e.g. private mode); the change still applies to this visit.
    }
}

/** The saved settings, with defaults for anything missing or unreadable. */
export function readDisplaySettings(): DisplaySettings {
    let rest: unknown = {};
    try {
        rest = JSON.parse(safeGet(DISPLAY_STORAGE_KEY) ?? "{}");
    } catch {
        // Ignore a damaged value and fall back to the defaults.
    }
    const merged = {
        ...DEFAULT_DISPLAY_SETTINGS,
        ...(typeof rest === "object" && rest ? rest : {}),
        theme: safeGet(THEME_STORAGE_KEY) ?? "system",
    };
    const parsed = displaySettingsSchema.safeParse(merged);
    return parsed.success ? parsed.data : DEFAULT_DISPLAY_SETTINGS;
}

/** Shows the settings on the page without saving them, e.g. while previewing. */
export function applyDisplaySettings(settings: Pick<DisplaySettings, "theme" | "textSize">) {
    const root = document.documentElement;
    const theme = settings.theme === "system" ? undefined : settings.theme;
    const textSize = settings.textSize === "100" ? undefined : settings.textSize;
    const apply = () => {
        if (theme) root.dataset.theme = theme;
        else delete root.dataset.theme;
        if (textSize) root.dataset.textSize = textSize;
        else delete root.dataset.textSize;
    };

    const themeChanges = root.dataset.theme !== theme;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (themeChanges && !reduceMotion && document.startViewTransition) {
        // Cross-fade the whole page as one picture (timing in globals.css). Fading each
        // element's colours instead ran unevenly: mixed and translucent colours blend in a
        // different colour space from plain ones, and shadows and rings didn't fade at all.
        document.startViewTransition(apply);
    } else {
        apply();
    }
}

/** Saves the settings, applies them and tells the rest of the page. */
export function saveDisplaySettings(settings: DisplaySettings) {
    const { theme, ...rest } = settings;
    safeSet(THEME_STORAGE_KEY, theme === "system" ? null : theme);
    safeSet(DISPLAY_STORAGE_KEY, JSON.stringify(rest));
    applyDisplaySettings(settings);
    window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Calls `onChange` when the settings change here or in another tab. */
export function subscribeDisplaySettings(onChange: () => void): () => void {
    function onStorage(event: StorageEvent) {
        if (event.key === THEME_STORAGE_KEY || event.key === DISPLAY_STORAGE_KEY) {
            applyDisplaySettings(readDisplaySettings());
            onChange();
        }
    }
    window.addEventListener(CHANGE_EVENT, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
        window.removeEventListener(CHANGE_EVENT, onChange);
        window.removeEventListener("storage", onStorage);
    };
}
