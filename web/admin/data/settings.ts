import { Bell, CircleHelp, FileText, Info, Lock, Palette, ShieldCheck, UserRound } from "lucide-react";
import type { SettingsNavItem } from "@/types/settings";

/** The staff settings sections, in the staff settings spec's order (§1.1). Workflow comes later. */
export const SETTINGS_NAV = [
    { href: "/settings/profile", label: "Profile", icon: UserRound },
    { href: "/settings/notifications", label: "Notifications", icon: Bell },
    { href: "/settings/display", label: "Display", icon: Palette },
    { href: "/settings/security", label: "Security", icon: ShieldCheck },
] as const satisfies readonly SettingsNavItem[];

/** Pages about Haema itself, listed under the sections. */
export const SETTINGS_ABOUT_LINKS = [
    { href: "/about", label: "About Haema", icon: Info },
    { href: "/faq", label: "FAQs", icon: CircleHelp },
    { href: "/privacy", label: "Privacy policy", icon: Lock },
    { href: "/terms", label: "Terms", icon: FileText },
] as const satisfies readonly SettingsNavItem[];
