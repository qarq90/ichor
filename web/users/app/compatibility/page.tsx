import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Blood group compatibility",
};

export default function CompatibilityPage() {
    return <PageLayout title="Blood group compatibility" />;
}
