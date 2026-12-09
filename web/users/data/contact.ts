import type { ContactTopic } from "@haema/shared";

/** Topics on the Contact form, in display order. */
export const CONTACT_TOPIC_OPTIONS: { value: ContactTopic; title: string }[] = [
    { value: "account", title: "My account" },
    { value: "donating", title: "Donating" },
    { value: "requests", title: "Blood requests" },
    { value: "blood_banks", title: "Blood banks" },
    { value: "privacy", title: "Privacy" },
    { value: "bug", title: "Something's broken" },
    { value: "other", title: "Something else" },
];

/** Shown beside the form; keep in step with how the team actually works. */
export const CONTACT_REPLY_TIME = "We reply by email within 2 working days.";

/** Pages that often answer the question before a message is needed. */
export const CONTACT_LINKS: { href: string; title: string; hint: string }[] = [
    { href: "/faq", title: "FAQs", hint: "Donating, requests and using Haema" },
    { href: "/eligibility", title: "Can I donate?", hint: "Check when you can give blood" },
    { href: "/privacy", title: "Privacy policy", hint: "What we keep and who sees it" },
];
