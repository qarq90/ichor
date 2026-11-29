import type { Metadata } from "next";
import { Dashboard } from "./dashboard";

export const metadata: Metadata = { title: "Dashboard · Haema Admin" };

// TODO(ui): dashboard layout pending.
export default function DashboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Dashboard</h1>
      <Dashboard />
    </main>
  );
}
