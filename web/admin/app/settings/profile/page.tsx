import type { Metadata } from "next";
import { StaffProfile } from "@/components/settings/staff-profile";
import { SettingsPage } from "@/components/settings/settings-page";

export const metadata: Metadata = {
    title: "Profile · Settings",
};

export default function ProfileSettingsPage() {
    return (
        <SettingsPage title="Profile" description="Who you are in Haema and what your role lets you do.">
            <StaffProfile />
        </SettingsPage>
    );
}
