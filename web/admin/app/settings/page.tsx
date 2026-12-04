import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Settings",
};

export default function SettingsPage() {
    return <PageLayout title="Settings" />;
}
