import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Contact",
};

export default function ContactPage() {
    return <PageLayout title="Contact" />;
}
