import type { LucideIcon } from "lucide-react";
import type { SETTINGS_NAV } from "@/data/settings";

/** A tab in the Settings navigation. */
export type SettingsNavItem = {
    href: string;
    label: string;
    icon: LucideIcon;
};

/** A Settings route, e.g. "/settings/display". */
export type SettingsHref = (typeof SETTINGS_NAV)[number]["href"];
