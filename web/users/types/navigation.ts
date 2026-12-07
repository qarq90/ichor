import type { LucideIcon } from "lucide-react";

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
