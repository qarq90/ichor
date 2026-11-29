import type { Metadata } from "next";
import { BankFinder } from "./bank-finder";

export const metadata: Metadata = { title: "Find a blood bank · Haema" };

// Public page: anyone can check stock before signing up.
// TODO(ui): page layout pending.
export default function BloodBanksPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 p-4">
      <div>
        <h1 className="text-xl font-semibold">Find a blood bank</h1>
        <p className="text-sm">Available units per blood group, updated as stock changes.</p>
      </div>
      <BankFinder />
    </main>
  );
}
