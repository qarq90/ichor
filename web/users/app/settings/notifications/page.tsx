import type { Metadata } from "next";
import { SignedInOnly } from "@/components/auth/signed-in-only";
import { NotificationSettingsForm } from "@/components/settings/notification-settings";
import { SettingsPage } from "@/components/settings/settings-page";

export const metadata: Metadata = {
    title: "Notifications · Settings",
};

export default function NotificationSettingsPage() {
    return (
        <SignedInOnly
            prompt={{
                returnTo: "/settings/notifications",
                title: "Sign in to choose your alerts",
                description: "Pick which requests you hear about, how far away, and when to keep things quiet.",
            }}
        >
            <SettingsPage
                title="Notifications"
                description="What Haema tells you about, how far away, and when to keep quiet."
            >
                <NotificationSettingsForm />
            </SettingsPage>
        </SignedInOnly>
    );
}
