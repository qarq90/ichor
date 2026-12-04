import type { Metadata } from "next";
import { SignedInOnly } from "@/components/auth/signed-in-only";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Settings",
};

export default function SettingsPage() {
    return (
        <SignedInOnly
            prompt={{
                returnTo: "/settings",
                title: "Sign in to change your settings",
                description: "Notifications, privacy and account settings are saved to your Haema account.",
            }}
        >
            <PageLayout title="Settings" />
        </SignedInOnly>
    );
}
