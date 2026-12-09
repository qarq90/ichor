import type { Metadata } from "next";
import { DisplaySettingsForm } from "@/components/settings/display-settings";
import { SettingsPage } from "@/components/settings/settings-page";

export const metadata: Metadata = {
    title: "Display · Settings",
};

export default function DisplaySettingsPage() {
    return (
        <SettingsPage title="Display" description="Theme, text size, and how dates and times are shown.">
            <DisplaySettingsForm />
        </SettingsPage>
    );
}
