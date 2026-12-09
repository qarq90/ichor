/*
 * The donor guide under the "Can I donate?" checker. General guidance in line with India's
 * NBTC rules, not medical advice; the blood bank's own check on the day decides.
 */

export type DonorFact = { figure: string; title: string; detail: string };

export const DONOR_FACTS: DonorFact[] = [
    {
        figure: "Up to 3",
        title: "people helped",
        detail: "One donation is split into red cells, plasma and platelets, each going to a different patient.",
    },
    {
        figure: "350 ml",
        title: "a standard donation",
        detail: "Less than a tenth of the blood in an adult's body. The donation itself takes about 10 minutes.",
    },
    {
        figure: "1–2 days",
        title: "to replace the plasma",
        detail: "Your body rebuilds the fluid part quickly. Red cells take about 4 to 6 weeks, hence the gap.",
    },
    {
        figure: "5 days",
        title: "platelets keep",
        detail: "They can't be stored for long, so banks need a steady stream of donors, not just in emergencies.",
    },
];

/** Each one 70 characters or fewer, so it fits on one line. */
export const BEFORE_TIPS = [
    "Eat a proper meal 2 to 3 hours before, and skip fatty food.",
    "Drink two extra glasses of water in the hours before you go.",
    "Get a good night's sleep the night before.",
    "Bring a photo ID and wear sleeves that roll up easily.",
];

/** Each one 70 characters or fewer, so it fits on one line. */
export const AFTER_TIPS = [
    "Rest 10 to 15 minutes and have the snack and drink you're offered.",
    "Drink plenty of fluids for the rest of the day.",
    "Skip heavy lifting, hard exercise and alcohol until the next day.",
    "Keep the plaster on for a few hours. If you feel faint, lie down.",
];

export type WaitAdvice = { title: string; detail: string };

/** One stop on the "When to wait" scale: how long, and the reasons that need that wait. */
export type WaitStep = { wait: string; reasons: WaitAdvice[] };

/** Common reasons to wait that the four answers above don't cover, shortest wait first. */
export const WAIT_STEPS: WaitStep[] = [
    {
        wait: "On the day",
        reasons: [
            { title: "Low haemoglobin", detail: "The bank tests it first. You need at least 12.5 g/dL." },
            { title: "Antibiotics or other medicines", detail: "Tell the bank. Many are fine, some mean a short wait." },
        ],
    },
    {
        wait: "24 hours",
        reasons: [{ title: "Alcohol", detail: "Come back the day after your last drink." }],
    },
    {
        wait: "Until you're well",
        reasons: [{ title: "A cold, flu or fever", detail: "Wait until you feel fully well again." }],
    },
    {
        wait: "12 months",
        reasons: [
            { title: "A tattoo, piercing or acupuncture", detail: "Counted from the day it was done." },
            { title: "Pregnancy or a recent birth", detail: "Counted from the birth." },
        ],
    },
];
