import type { Metadata } from "next";
import { DonationHistory } from "./donation-history";

export const metadata: Metadata = { title: "My donations · Haema" };

// TODO(ui): page layout pending.
export default function HistoryPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">My donations</h1>
      <DonationHistory />
    </main>
  );
}
