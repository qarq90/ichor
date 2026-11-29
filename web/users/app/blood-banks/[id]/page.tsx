import { Suspense } from "react";
import type { Metadata } from "next";
import { BankDetail } from "./bank-detail";

export const metadata: Metadata = { title: "Blood bank · Haema" };

// TODO(ui): page layout pending.
export default function BloodBankPage({ params }: PageProps<"/blood-banks/[id]">) {
  return (
    <main className="mx-auto w-full max-w-2xl p-4">
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <BankDetail params={params} />
      </Suspense>
    </main>
  );
}
