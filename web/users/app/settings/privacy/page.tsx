import type { Metadata } from "next";
import { SignedInOnly } from "@/components/auth/signed-in-only";
import { PrivacySettingsForm } from "@/components/settings/privacy-settings";
import { SettingsPage } from "@/components/settings/settings-page";

export const metadata: Metadata = {
    title: "Privacy · Settings",
};

export default function PrivacySettingsPage() {
    return (
        <SignedInOnly
            prompt={{
                returnTo: "/settings/privacy",
                title: "Sign in to manage your privacy",
                description: "Choose who can contact you, see what others can see, and download your data.",
            }}
        >
            <SettingsPage
                title="Privacy"
                description="Who can contact you, what others can see, and a copy of your data."
            >
                <PrivacySettingsForm />
            </SettingsPage>
        </SignedInOnly>
    );
}
