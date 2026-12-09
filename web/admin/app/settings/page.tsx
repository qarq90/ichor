import { redirect } from "next/navigation";

/** Settings opens on Profile (staff settings spec §1.1). */
export default function SettingsIndexPage() {
    redirect("/settings/profile");
}
