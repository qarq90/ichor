import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Join the Rare Blood Network",
};

export default function RareNetworkRegisterPage() {
    return <PageLayout title="Join the Rare Blood Network" />;
}
