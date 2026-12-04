"use client";

import { Moon, Sun } from "lucide-react";

/** Read before paint by the script in app/layout.tsx; keep the two in sync. */
const STORAGE_KEY = "haema-theme";

/** Matches the 0.25s fade in globals.css, plus a little slack. */
const FADE_MS = 300;

let fadeTimer: number | undefined;

/**
 * Switches between light and dark and remembers the choice. Until it is first used, the
 * page follows the system setting. The icon is picked by CSS (`dark:`), so the button
 * needs no state and renders the same on the server and the client.
 */
export function ThemeToggle({ className }: { className?: string }) {
    function toggle() {
        const root = document.documentElement;
        const current =
            root.dataset.theme ??
            (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
        const next = current === "dark" ? "light" : "dark";

        // Fade the colours (see .theme-transition in globals.css), then drop the class.
        root.classList.add("theme-transition");
        window.clearTimeout(fadeTimer);
        fadeTimer = window.setTimeout(() => root.classList.remove("theme-transition"), FADE_MS);
        root.dataset.theme = next;
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch {
            // Storage can be blocked (e.g. private mode); the switch still works for this visit.
        }
    }

    return (
        <button
            type="button"
            onClick={toggle}
            aria-label="Switch between light and dark theme"
            title="Switch theme"
            className={className}
        >
            {/* Shows the theme you'd switch to. */}
            <Moon className="size-[18px] dark:hidden" strokeWidth={1.75} aria-hidden="true" />
            <Sun className="hidden size-[18px] dark:block" strokeWidth={1.75} aria-hidden="true" />
        </button>
    );
}
