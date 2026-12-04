import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "My bookings",
};

export default function DonateBookingsPage() {
    return <PageLayout title="My bookings" />;
}
