import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Drop Trace",
};

export default function TracePage() {
    return <PageLayout title="Drop Trace" />;
}
