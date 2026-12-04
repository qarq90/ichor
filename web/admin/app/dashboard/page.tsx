import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Dashboard",
};

export default function DashboardPage() {
    return <PageLayout title="Dashboard" />;
}
