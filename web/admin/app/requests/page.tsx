import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Blood requests",
};

export default function RequestsPage() {
    return <PageLayout title="Blood requests" />;
}
