import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Rare Blood Network settings",
};

export default function RareNetworkSettingsPage() {
    return <PageLayout title="Rare Blood Network settings" />;
}
