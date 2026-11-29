import type { Metadata } from "next";
import { EligibilityChecker } from "./eligibility-checker";

export const metadata: Metadata = { title: "Can I donate? · Haema" };

// Public page: anyone can check before signing up.
// TODO(ui): page layout pending.
export default function EligibilityPage() {
  return (
    <main className="mx-auto w-full max-w-lg p-4">
      <h1 className="mb-4 text-xl font-semibold">Can I donate blood?</h1>
      <EligibilityChecker />
    </main>
  );
}
