import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Rare Blood Network",
};

export default function RareNetworkPage() {
    return <PageLayout title="Rare Blood Network" />;
}
