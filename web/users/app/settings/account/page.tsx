import type { Metadata } from "next";
import { SignedInOnly } from "@/components/auth/signed-in-only";
import { AccountSettings } from "@/components/settings/account-settings";
import { SettingsPage } from "@/components/settings/settings-page";

export const metadata: Metadata = {
    title: "Account · Settings",
};

export default function AccountSettingsPage() {
    return (
        <SignedInOnly
            prompt={{
                returnTo: "/settings/account",
                title: "Sign in to manage your account",
                description: "Sign-in methods, the devices you're signed in on, and deleting your account.",
            }}
        >
            <SettingsPage
                title="Account"
                description="How you sign in, where you're signed in, and deleting your account."
            >
                <AccountSettings />
            </SettingsPage>
        </SignedInOnly>
    );
}
