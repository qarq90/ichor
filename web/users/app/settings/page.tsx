import { redirect } from "next/navigation";

/** Settings opens on its first section (spec §1.1). */
export default function SettingsPage() {
    redirect("/settings/notifications");
}
