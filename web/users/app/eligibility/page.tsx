import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Can I donate?",
};

export default function EligibilityPage() {
    return <PageLayout title="Can I donate?" />;
}
