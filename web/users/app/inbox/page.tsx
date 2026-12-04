import type { Metadata } from "next";
import { SignedInOnly } from "@/components/auth/signed-in-only";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Inbox",
};

export default function InboxPage() {
    return (
        <SignedInOnly
            prompt={{
                returnTo: "/inbox",
                title: "Sign in to see your inbox",
                description: "Updates on your blood requests, appointments and donations arrive here.",
            }}
        >
            <PageLayout title="Inbox" />
        </SignedInOnly>
    );
}
