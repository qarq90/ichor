import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Squads",
};

export default function QuestSquadsPage() {
    return <PageLayout title="Squads" />;
}
