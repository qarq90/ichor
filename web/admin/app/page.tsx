import { redirect } from "next/navigation";

/** Staff land on the Dashboard (staff settings spec §3, default landing page). */
export default function AdminHomePage() {
    redirect("/dashboard");
}
