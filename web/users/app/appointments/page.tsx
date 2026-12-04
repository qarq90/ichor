import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Appointments",
};

export default function AppointmentsPage() {
    return <PageLayout title="Appointments" />;
}
