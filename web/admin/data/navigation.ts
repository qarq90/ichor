import { CalendarDays, Droplet, HeartPulse, Inbox, LayoutDashboard, Settings, UsersRound } from "lucide-react";
import type { NavSection } from "@/types/navigation";

/**
 * Admin-app navigation for blood bank staff (CLAUDE.md §9, admin MVP). Dashboard, Requests
 * and Appointments are not built yet.
 */
export const NAV_SECTIONS: NavSection[] = [
    {
        title: "Blood bank",
        items: [
            { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
            { label: "Blood requests", href: "/requests", icon: Droplet },
            { label: "Appointments", href: "/appointments", icon: CalendarDays },
            { label: "Donors", href: "/donors", icon: UsersRound },
        ],
    },
    {
        title: "Support",
        items: [{ label: "Messages", href: "/messages", icon: Inbox }],
    },
    {
        title: "Account",
        items: [
            { label: "Settings", href: "/settings", icon: Settings },
            { label: "About Haema", href: "/about", icon: HeartPulse },
        ],
    },
];
