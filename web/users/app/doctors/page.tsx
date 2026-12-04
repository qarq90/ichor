import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Doctors",
};

export default function DoctorsPage() {
    return <PageLayout title="Doctors" />;
}
