import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Leaderboard",
};

export default function QuestLeaderboardPage() {
    return <PageLayout title="Leaderboard" />;
}
