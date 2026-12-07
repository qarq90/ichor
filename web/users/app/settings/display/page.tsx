import type { Metadata } from "next";
import { SignedInOnly } from "@/components/auth/signed-in-only";
import { DisplaySettingsForm } from "@/components/settings/display-settings";
import { SettingsPage } from "@/components/settings/settings-page";

export const metadata: Metadata = {
    title: "Display · Settings",
};

export default function DisplaySettingsPage() {
    return (
        <SignedInOnly
            prompt={{
                returnTo: "/settings/display",
                title: "Sign in to change how Haema looks",
                description: "Theme, text size, and how dates and times are shown.",
            }}
        >
            <SettingsPage title="Display" description="Theme, text size, and how dates and times are shown.">
                <DisplaySettingsForm />
            </SettingsPage>
        </SignedInOnly>
    );
}
