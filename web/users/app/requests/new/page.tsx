import type { Metadata } from "next";
import { RequestForm } from "./request-form";

export const metadata: Metadata = { title: "Request blood · Haema" };

// TODO(ui): page layout pending.
export default function NewRequestPage() {
  return (
    <main className="mx-auto w-full max-w-lg p-4">
      <h1 className="mb-1 text-xl font-semibold">Request blood</h1>
      <p className="mb-6 text-sm">
        A blood bank reviews every request. Compatible donors nearby are alerted straight away.
      </p>
      <RequestForm />
    </main>
  );
}
