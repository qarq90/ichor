import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Book a donation",
};

export default function DonateBookPage() {
    return <PageLayout title="Book a donation" />;
}
