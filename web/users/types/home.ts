import type { LucideIcon } from "lucide-react";

/** A "Get started" card on the home page. */
export type QuickLink = {
    label: string;
    text: string;
    href: string;
    icon: LucideIcon;
};

/** One step of "How a request works" on the home page. */
export type HowItWorksStep = {
    title: string;
    text: string;
    icon: LucideIcon;
};
