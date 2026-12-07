import type { DisplaySettings } from "@haema/shared";

/** Times show in the project's timezone; it isn't a setting (spec §3.3). */
const TIME_ZONE = "Asia/Kolkata";

function parts(date: Date, options: Intl.DateTimeFormatOptions) {
    const out: Record<string, string> = {};
    for (const p of new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, ...options }).formatToParts(date)) {
        out[p.type] = p.value;
    }
    return out;
}

/** "07 Dec 2026", "07/12/2026" or "2026-12-07", as the user chose. */
export function formatDate(date: Date, format: DisplaySettings["dateFormat"]): string {
    if (format === "d_mmm_yyyy") {
        const p = parts(date, { day: "2-digit", month: "short", year: "numeric" });
        // Some browsers write "Sept"; every month here is three letters.
        return `${p.day} ${p.month?.slice(0, 3)} ${p.year}`;
    }
    const p = parts(date, { day: "2-digit", month: "2-digit", year: "numeric" });
    return format === "iso" ? `${p.year}-${p.month}-${p.day}` : `${p.day}/${p.month}/${p.year}`;
}

/** "2:05 pm" or "14:05", as the user chose. */
export function formatTime(date: Date, format: DisplaySettings["timeFormat"]): string {
    const p = parts(date, { hour: "numeric", minute: "2-digit", hour12: format === "12h" });
    if (format === "24h") return `${p.hour.padStart(2, "0")}:${p.minute}`;
    return `${p.hour}:${p.minute} ${p.dayPeriod?.toLowerCase() ?? ""}`.trim();
}
