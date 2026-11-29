import type { Metadata } from "next";
import { DonorsView } from "./donors-view";

export const metadata: Metadata = { title: "Donors · Haema Admin" };

// TODO(ui): page layout pending.
export default function DonorsPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Donor directory</h1>
      <DonorsView />
    </main>
  );
}
