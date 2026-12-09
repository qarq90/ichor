/** What a Contact message is about, so it reaches the right person. */
export const CONTACT_TOPICS = [
    "account",
    "donating",
    "requests",
    "blood_banks",
    "privacy",
    "bug",
    "other",
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export const CONTACT_SUBJECT_MAX = 120;
export const CONTACT_MESSAGE_MIN = 20;
export const CONTACT_MESSAGE_MAX = 4000;
