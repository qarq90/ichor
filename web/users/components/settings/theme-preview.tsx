import type { DisplaySettings } from "@haema/shared";
import { cn } from "@/lib/utils";

/** Fixed colours, so each card shows its own theme whatever the page is using now. */
const SWATCHES = {
    light: { bg: "#fafafa", fg: "#1c1c1e", accent: "#e05a5a", line: "rgba(28,28,30,0.14)" },
    dark: { bg: "#1c1c1e", fg: "#fafafa", accent: "#f07575", line: "rgba(250,250,250,0.16)" },
    contrast: { bg: "#ffffff", fg: "#000000", accent: "#9f1d17", line: "#000000" },
} as const;

function Window({ swatch, className }: { swatch: (typeof SWATCHES)[keyof typeof SWATCHES]; className?: string }) {
    return (
        <div className={cn("flex h-full gap-1.5 p-2", className)} style={{ background: swatch.bg }}>
            <div className="w-1/4 space-y-1 rounded-md p-1" style={{ border: `1px solid ${swatch.line}` }}>
                <div className="h-1 w-3/4 rounded-full" style={{ background: swatch.accent }} />
                <div className="h-1 w-full rounded-full opacity-50" style={{ background: swatch.fg }} />
                <div className="h-1 w-2/3 rounded-full opacity-50" style={{ background: swatch.fg }} />
            </div>
            <div className="flex-1 space-y-1.5 p-1">
                <div className="h-1.5 w-2/3 rounded-full" style={{ background: swatch.fg }} />
                <div className="h-1 w-full rounded-full opacity-40" style={{ background: swatch.fg }} />
                <div className="h-1 w-5/6 rounded-full opacity-40" style={{ background: swatch.fg }} />
                <div className="mt-2 h-3 w-10 rounded-full" style={{ background: swatch.accent }} />
            </div>
        </div>
    );
}

/** A small picture of the page in a theme. "System" shows light and dark side by side. */
export function ThemePreview({ theme }: { theme: DisplaySettings["theme"] }) {
    return (
        <div
            aria-hidden="true"
            className="relative h-20 overflow-hidden rounded-xl border"
        >
            {theme === "system" ? (
                <>
                    <Window swatch={SWATCHES.light} className="absolute inset-0" />
                    <Window
                        swatch={SWATCHES.dark}
                        className="absolute inset-0 [clip-path:polygon(60%_0,100%_0,100%_100%,40%_100%)]"
                    />
                </>
            ) : (
                <Window swatch={SWATCHES[theme]} />
            )}
        </div>
    );
}
