import {
    ArrowLeftRight,
    CalendarDays,
    CircleHelp,
    Droplet,
    FileText,
    Gem,
    HandHeart,
    House,
    Inbox,
    Info,
    LayoutDashboard,
    Lock,
    Mail,
    MapPin,
    Newspaper,
    Route,
    Settings,
    ShieldCheck,
    Stethoscope,
    Tent,
    Trophy,
    UserRound,
    type LucideIcon,
} from "lucide-react";

/** A sub-page shown as a plain, always-visible link under its parent. */
export type NavSubLink = {
    label: string;
    href: string;
};

export type NavLink = {
    label: string;
    href: string;
    icon: LucideIcon;
    children?: NavSubLink[];
};

export type NavSection = {
    title: string;
    items: NavLink[];
};

/**
 * Users-app navigation. Only static routes are listed; detail pages such as
 * /blood-banks/[id] are reached from their list pages. Pages are not built yet.
 */
export const NAV_SECTIONS: NavSection[] = [
    {
        title: "Explore",
        items: [
            { label: "Home", href: "/", icon: House },
            { label: "Blood banks", href: "/blood-banks", icon: MapPin },
            { label: "Camps", href: "/camps", icon: Tent },
            { label: "Doctors", href: "/doctors", icon: Stethoscope },
            {
                label: "Blog",
                href: "/blog",
                icon: Newspaper,
            },
            { label: "Can I donate?", href: "/eligibility", icon: ShieldCheck },
            {
                label: "Compatibility",
                href: "/compatibility",
                icon: ArrowLeftRight,
            },
        ],
    },
    {
        title: "My Haema",
        items: [
            { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
            {
                label: "Blood requests",
                href: "/requests",
                icon: Droplet,
            },
            {
                label: "Donate",
                href: "/donate",
                icon: HandHeart,
            },
            {
                label: "Appointments",
                href: "/appointments",
                icon: CalendarDays,
            },
            {
                label: "HemoQuest",
                href: "/quest",
                icon: Trophy,
            },
            { label: "Drop Trace", href: "/trace", icon: Route },
            {
                label: "Rare Blood Types",
                href: "/rare-network",
                icon: Gem,
            },
        ],
    },
    {
        title: "Account",
        items: [
            { label: "Inbox", href: "/inbox", icon: Inbox },
            { label: "Profile", href: "/profile", icon: UserRound },
            { label: "Settings", href: "/settings", icon: Settings },
        ],
    },
    // {
    //     title: "About",
    //     items: [
    //         { label: "About Haema", href: "/about", icon: Info },
    //         { label: "FAQ", href: "/faq", icon: CircleHelp },
    //         { label: "Contact", href: "/contact", icon: Mail },
    //         { label: "Privacy", href: "/privacy", icon: Lock },
    //         { label: "Terms", href: "/terms", icon: FileText },
    //     ],
    // },
];
