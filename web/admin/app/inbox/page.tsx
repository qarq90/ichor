import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Inbox",
};

export default function InboxPage() {
    return <PageLayout title="Inbox" />;
}
