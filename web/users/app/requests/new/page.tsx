import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Request blood",
};

export default function RequestsNewPage() {
    return <PageLayout title="Request blood" />;
}
