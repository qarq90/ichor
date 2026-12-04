import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "HemoQuest",
};

export default function QuestPage() {
    return <PageLayout title="HemoQuest" />;
}
