import { BLOOD_GROUPS } from "./blood-groups";
import { GENDERS } from "./profile";

/*
 * The health check a donor answers on their profile, before "My details". The questions and
 * waiting periods follow India's NBTC donor-selection guidance, simplified for a student
 * project: a guide, not medical advice. The blood bank always asks again before a donation.
 */

/** Bump when questions or rules change, so old answers can be asked again. */
export const HEALTH_QUESTIONNAIRE_VERSION = 1;

export const HEALTH_SECTIONS = ["basics", "conditions", "recent", "lifestyle"] as const;
export type HealthSection = (typeof HEALTH_SECTIONS)[number];

/** What picking an option means for donating. */
export type HealthEffect =
    /** Can't donate; talk to a doctor. */
    | { kind: "cannot_donate"; reason: string }
    /** Can donate again once this many days have passed since answering. */
    | { kind: "wait"; days: number; reason: string }
    /** Fine, but worth knowing before donating. */
    | { kind: "note"; reason: string };

export type HealthOption = {
    id: string;
    label: string;
    effect?: HealthEffect;
    /** In a multi-choice question, picking this clears the others (e.g. "None of these"). */
    exclusive?: true;
};

export type HealthQuestion = {
    id: string;
    section: HealthSection;
    /** single: pick one; multi: tick any that apply. */
    type: "single" | "multi";
    text: string;
    help?: string;
    options: HealthOption[];
    /** Shown only when an earlier answer matches, e.g. pregnancy only for women. */
    showIf?: { questionId: string; anyOf: string[] };
};

const NONE: HealthOption = { id: "none", label: "None of these", exclusive: true };

export const HEALTH_QUESTIONS: HealthQuestion[] = [
    // --- Basics ---
    {
        id: "blood_group",
        section: "basics",
        type: "single",
        text: "What's your blood group?",
        help: "If you're not sure, choose \"I don't know\". A blood bank will test it when you donate.",
        options: [
            ...BLOOD_GROUPS.map((g) => ({ id: g, label: g.replace("-", "−") })),
            { id: "unknown", label: "I don't know" },
        ],
    },
    {
        id: "gender",
        section: "basics",
        type: "single",
        text: "What's your gender?",
        help: "Asked only because it sets the gap between donations.",
        options: GENDERS.map((g) => ({
            id: g,
            label: { male: "Male", female: "Female", other: "Other", prefer_not_to_say: "Prefer not to say" }[g],
        })),
    },
    {
        id: "age",
        section: "basics",
        type: "single",
        text: "How old are you?",
        options: [
            { id: "under_18", label: "Under 18", effect: { kind: "cannot_donate", reason: "Donors must be at least 18." } },
            { id: "18_25", label: "18–25" },
            { id: "26_40", label: "26–40" },
            { id: "41_55", label: "41–55" },
            { id: "56_65", label: "56–65" },
            { id: "over_65", label: "Over 65", effect: { kind: "cannot_donate", reason: "Donors must be 65 or younger." } },
        ],
    },
    {
        id: "weight",
        section: "basics",
        type: "single",
        text: "How much do you weigh?",
        options: [
            { id: "under_45", label: "Under 45 kg", effect: { kind: "cannot_donate", reason: "Donors must weigh at least 45 kg." } },
            { id: "45_54", label: "45–54 kg" },
            { id: "55_70", label: "55–70 kg" },
            { id: "over_70", label: "Over 70 kg" },
        ],
    },

    // --- Long-term conditions ---
    {
        id: "conditions",
        section: "conditions",
        type: "multi",
        text: "Have you ever had any of these?",
        help: "Tick all that apply. Your answers stay private.",
        options: [
            { id: "heart", label: "Heart disease", effect: { kind: "cannot_donate", reason: "Heart disease" } },
            { id: "diabetes_insulin", label: "Diabetes treated with insulin", effect: { kind: "cannot_donate", reason: "Diabetes treated with insulin" } },
            { id: "epilepsy", label: "Epilepsy or fits", effect: { kind: "cannot_donate", reason: "Epilepsy or fits" } },
            { id: "cancer", label: "Cancer", effect: { kind: "cannot_donate", reason: "Cancer" } },
            { id: "kidney", label: "Kidney disease", effect: { kind: "cannot_donate", reason: "Kidney disease" } },
            { id: "liver", label: "Liver disease", effect: { kind: "cannot_donate", reason: "Liver disease" } },
            { id: "bleeding", label: "A bleeding disorder", effect: { kind: "cannot_donate", reason: "A bleeding disorder" } },
            { id: "hepatitis", label: "Hepatitis B or C", effect: { kind: "cannot_donate", reason: "Hepatitis B or C" } },
            { id: "hiv", label: "HIV", effect: { kind: "cannot_donate", reason: "HIV" } },
            { id: "tb", label: "Tuberculosis (TB) in the last 2 years", effect: { kind: "wait", days: 730, reason: "Tuberculosis in the last 2 years" } },
            NONE,
        ],
    },
    {
        id: "blood_pressure",
        section: "conditions",
        type: "single",
        text: "How's your blood pressure?",
        options: [
            { id: "normal", label: "Normal" },
            { id: "controlled", label: "High, but controlled with medicine" },
            { id: "uncontrolled", label: "High and not controlled", effect: { kind: "cannot_donate", reason: "Blood pressure that isn't under control" } },
            { id: "unknown", label: "I don't know", effect: { kind: "note", reason: "The blood bank checks your blood pressure before you donate." } },
        ],
    },

    // --- Recent events ---
    {
        id: "fever",
        section: "recent",
        type: "single",
        text: "Have you had a fever, cold or infection in the last 2 weeks?",
        options: [
            { id: "no", label: "No" },
            { id: "yes", label: "Yes", effect: { kind: "wait", days: 14, reason: "A recent fever or infection" } },
        ],
    },
    {
        id: "antibiotics",
        section: "recent",
        type: "single",
        text: "Have you taken antibiotics in the last 2 weeks?",
        options: [
            { id: "no", label: "No" },
            { id: "yes", label: "Yes", effect: { kind: "wait", days: 14, reason: "Antibiotics in the last 2 weeks" } },
        ],
    },
    {
        id: "surgery",
        section: "recent",
        type: "single",
        text: "Have you had surgery recently?",
        options: [
            { id: "no", label: "No" },
            { id: "minor", label: "Minor surgery in the last 6 months", effect: { kind: "wait", days: 180, reason: "Minor surgery in the last 6 months" } },
            { id: "major", label: "Major surgery in the last 12 months", effect: { kind: "wait", days: 365, reason: "Major surgery in the last 12 months" } },
        ],
    },
    {
        id: "transfusion",
        section: "recent",
        type: "single",
        text: "Have you received blood in the last 12 months?",
        options: [
            { id: "no", label: "No" },
            { id: "yes", label: "Yes", effect: { kind: "wait", days: 365, reason: "A blood transfusion in the last 12 months" } },
        ],
    },
    {
        id: "tattoo",
        section: "recent",
        type: "single",
        text: "Have you had a tattoo, piercing or acupuncture in the last 12 months?",
        options: [
            { id: "no", label: "No" },
            { id: "yes", label: "Yes", effect: { kind: "wait", days: 365, reason: "A tattoo, piercing or acupuncture in the last 12 months" } },
        ],
    },
    {
        id: "malaria",
        section: "recent",
        type: "single",
        text: "Have you had malaria?",
        options: [
            { id: "never", label: "Never" },
            { id: "recent", label: "Yes, in the last 3 months", effect: { kind: "wait", days: 90, reason: "Malaria in the last 3 months" } },
            { id: "past", label: "Yes, more than 3 months ago" },
        ],
    },
    {
        id: "vaccine",
        section: "recent",
        type: "single",
        text: "Have you had a vaccine in the last 4 weeks?",
        options: [
            { id: "no", label: "No" },
            { id: "yes", label: "Yes", effect: { kind: "wait", days: 28, reason: "A vaccine in the last 4 weeks" } },
        ],
    },
    {
        id: "pregnancy",
        section: "recent",
        type: "single",
        text: "Are any of these true for you?",
        showIf: { questionId: "gender", anyOf: ["female"] },
        options: [
            { id: "none", label: "None of these" },
            { id: "pregnant", label: "I'm pregnant", effect: { kind: "wait", days: 365, reason: "Pregnancy" } },
            { id: "birth", label: "I gave birth or had a miscarriage in the last 12 months", effect: { kind: "wait", days: 365, reason: "A birth or miscarriage in the last 12 months" } },
            { id: "breastfeeding", label: "I'm breastfeeding", effect: { kind: "wait", days: 365, reason: "Breastfeeding" } },
        ],
    },
    {
        id: "alcohol",
        section: "recent",
        type: "single",
        text: "Have you had alcohol in the last 24 hours?",
        options: [
            { id: "no", label: "No" },
            { id: "yes", label: "Yes", effect: { kind: "wait", days: 1, reason: "Alcohol in the last 24 hours" } },
        ],
    },

    // --- Lifestyle ---
    {
        id: "meal",
        section: "lifestyle",
        type: "single",
        text: "When did you last eat a proper meal?",
        options: [
            { id: "recent", label: "In the last 4 hours" },
            { id: "longer", label: "More than 4 hours ago", effect: { kind: "note", reason: "Eat a meal in the 4 hours before you donate." } },
        ],
    },
    {
        id: "sleep",
        section: "lifestyle",
        type: "single",
        text: "How did you sleep last night?",
        options: [
            { id: "enough", label: "6 hours or more" },
            { id: "short", label: "Less than 6 hours", effect: { kind: "note", reason: "Get a good night's sleep before you donate." } },
        ],
    },
    {
        id: "smoking",
        section: "lifestyle",
        type: "single",
        text: "Do you smoke?",
        options: [
            { id: "no", label: "No" },
            { id: "yes", label: "Yes", effect: { kind: "note", reason: "Don't smoke for 2 hours before or after donating." } },
        ],
    },
    {
        id: "travel",
        section: "lifestyle",
        type: "single",
        text: "Have you travelled outside India in the last 3 months?",
        options: [
            { id: "no", label: "No" },
            { id: "yes", label: "Yes", effect: { kind: "note", reason: "Tell the blood bank where you travelled; some places mean a short wait." } },
        ],
    },
];

/** Answers by question id: one option id, or a list for multi-choice questions. */
export type HealthAnswers = Record<string, string | string[]>;
