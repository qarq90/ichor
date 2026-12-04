import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Blog",
};

export default function BlogPage() {
    return <PageLayout title="Blog" />;
}
