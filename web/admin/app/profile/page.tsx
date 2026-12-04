import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Profile",
};

export default function ProfilePage() {
    return <PageLayout title="Profile" />;
}
