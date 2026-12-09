import type { HealthSection } from "@haema/shared";

/** The four parts of the health check, as the progress bar names them. */
export const HEALTH_SECTION_LABELS: Record<HealthSection, string> = {
    basics: "About you",
    conditions: "Health history",
    recent: "Recent weeks",
    lifestyle: "Day to day",
};
