import { Suspense } from "react";
import type { Metadata } from "next";
import { BookingFlow } from "./booking-flow";

export const metadata: Metadata = { title: "Book a donation · Haema" };

// TODO(ui): page layout pending.
export default function NewAppointmentPage() {
  return (
    <main className="mx-auto w-full max-w-2xl p-4">
      <h1 className="mb-4 text-xl font-semibold">Book a donation</h1>
      {/* ?bankId= is request-time data, so the flow streams in under Suspense. */}
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <BookingFlow />
      </Suspense>
    </main>
  );
}
