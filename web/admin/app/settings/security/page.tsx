import type { Metadata } from "next";
import { StaffSecurity } from "@/components/settings/staff-security";
import { SettingsPage } from "@/components/settings/settings-page";

export const metadata: Metadata = {
    title: "Security · Settings",
};

export default function SecuritySettingsPage() {
    return (
        <SettingsPage title="Security" description="Your sign-in sessions and what you've done in Haema.">
            <StaffSecurity />
        </SettingsPage>
    );
}
