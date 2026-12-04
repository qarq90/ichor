import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Donate blood",
};

export default function DonatePage() {
    return <PageLayout title="Donate blood" />;
}
