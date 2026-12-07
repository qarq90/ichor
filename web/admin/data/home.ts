import {
    ArrowLeftRight,
    BellRing,
    Building2,
    ClipboardCheck,
    Droplet,
    MapPin,
    Tent,
} from "lucide-react";
import type { HowItWorksStep, QuickLink } from "@/types/home";

/** The "Get started" cards on the home page. */
export const QUICK_LINKS: QuickLink[] = [
    {
        label: "Find a blood bank",
        text: "See live stock by blood group near you.",
        href: "/blood-banks",
        icon: MapPin,
    },
    {
        label: "Donation camps",
        text: "Find a camp and book a time slot.",
        href: "/camps",
        icon: Tent,
    },
    {
        label: "Can I donate?",
        text: "A quick check before you book.",
        href: "/eligibility",
        icon: ClipboardCheck,
    },
    {
        label: "Compatibility",
        text: "Which blood groups can give to which.",
        href: "/compatibility",
        icon: ArrowLeftRight,
    },
];

export const HOW_IT_WORKS: HowItWorksStep[] = [
    {
        title: "Raise a request",
        text: "Add the patient's details and the hospital's requisition slip.",
        icon: Droplet,
    },
    {
        title: "Donors are alerted",
        text: "Compatible donors in the same city hear about it straight away.",
        icon: BellRing,
    },
    {
        title: "The blood bank verifies",
        text: "Staff check the request and reserve or issue units from stock.",
        icon: Building2,
    },
];
