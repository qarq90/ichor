"use client";

import { Moon, Sun } from "lucide-react";
import { readDisplaySettings, saveDisplaySettings } from "@/lib/display-preferences";

/**
 * Switches between light and dark and remembers the choice. It shares its value with
 * Settings → Display, so changing either updates the other. Until a theme is chosen, the
 * page follows the system setting. The icon is picked by CSS (`dark:`), so the button
 * needs no state and renders the same on the server and the client.
 */
export function ThemeToggle({ className }: { className?: string }) {
    function toggle() {
        const root = document.documentElement;
        const current =
            root.dataset.theme === "dark" || root.dataset.theme === "light"
                ? root.dataset.theme
                : window.matchMedia("(prefers-color-scheme: dark)").matches
                  ? "dark"
                  : "light";
        saveDisplaySettings({ ...readDisplaySettings(), theme: current === "dark" ? "light" : "dark" });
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
