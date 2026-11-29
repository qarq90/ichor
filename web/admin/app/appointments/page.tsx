import type { Metadata } from "next";
import { AppointmentsView } from "./appointments-view";

export const metadata: Metadata = { title: "Appointments · Haema Admin" };

// TODO(ui): page layout pending.
export default function AppointmentsPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Donation appointments</h1>
      <AppointmentsView />
    </main>
  );
}
