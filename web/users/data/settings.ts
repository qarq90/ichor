import {
    Bell,
    CircleHelp,
    FileText,
    Info,
    Lock,
    Mail,
    Palette,
    ShieldCheck,
    UserCog,
} from "lucide-react";
import type { SettingsNavItem } from "@/types/settings";

/** The Settings sections, in the order of the tabs (spec §1.1). */
export const SETTINGS_NAV = [
    { href: "/settings/notifications", label: "Notifications", icon: Bell },
    { href: "/settings/privacy", label: "Privacy", icon: ShieldCheck },
    { href: "/settings/display", label: "Display", icon: Palette },
    { href: "/settings/account", label: "Account", icon: UserCog },
] as const satisfies readonly SettingsNavItem[];

/** Pages about Haema itself, listed under the sections (same order as the sidebar's group). */
export const SETTINGS_ABOUT_LINKS = [
    { href: "/about", label: "About Haema", icon: Info },
    { href: "/faq", label: "FAQs", icon: CircleHelp },
    { href: "/contact", label: "Contact", icon: Mail },
    { href: "/privacy", label: "Privacy policy", icon: Lock },
    { href: "/terms", label: "Terms", icon: FileText },
] as const satisfies readonly SettingsNavItem[];
