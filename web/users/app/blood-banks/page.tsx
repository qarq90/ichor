import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Blood banks",
};

export default function BloodBanksPage() {
    return <PageLayout title="Blood banks" />;
}
