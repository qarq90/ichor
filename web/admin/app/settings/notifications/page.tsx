import type { Metadata } from "next";
import { StaffNotificationsForm } from "@/components/settings/staff-notifications";
import { SettingsPage } from "@/components/settings/settings-page";

export const metadata: Metadata = {
    title: "Notifications · Settings",
};

export default function NotificationsSettingsPage() {
    return (
        <SettingsPage title="Notifications" description="Which blood bank alerts reach you, and when.">
            <StaffNotificationsForm />
        </SettingsPage>
    );
}
