import { EyeOff, Hospital, UserRound } from "lucide-react";

/** "What others can see" in Settings → Privacy (spec §3.2). */
export const VISIBILITY_SUMMARY = [
    {
        icon: UserRound,
        who: "Requesters see",
        what: "Your first name and roughly how far away you are, and your phone only if you chose to share it.",
    },
    {
        icon: Hospital,
        who: "Blood banks see",
        what: "Your name, blood group, eligibility details and your donation history with them.",
    },
    {
        icon: EyeOff,
        who: "Nobody sees",
        what: "Your exact location, your date of birth, your weight, or your profile page.",
    },
] as const;
