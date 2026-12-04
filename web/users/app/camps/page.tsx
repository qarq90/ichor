import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Donation camps",
};

export default function CampsPage() {
    return <PageLayout title="Donation camps" />;
}
