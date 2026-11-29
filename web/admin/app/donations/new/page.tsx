import { Suspense } from "react";
import type { Metadata } from "next";
import { RecordDonationForm } from "./record-donation-form";

export const metadata: Metadata = { title: "Record donation · Haema Admin" };

// TODO(ui): page layout pending.
export default function RecordDonationPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Record a donation</h1>
      <p className="text-sm">
        Creates the inventory units, updates the donor&apos;s last donation date and completes their appointment, all
        together.
      </p>
      {/* Reads ?donorId=&bankId=&appointmentId= (request-time), so it streams under Suspense. */}
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <RecordDonationForm />
      </Suspense>
    </main>
  );
}
