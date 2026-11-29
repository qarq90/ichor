import { Suspense } from "react";
import type { Metadata } from "next";
import { InventoryView } from "./inventory-view";

export const metadata: Metadata = { title: "Inventory · Haema Admin" };

// TODO(ui): page layout pending.
export default function InventoryPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Inventory</h1>
      {/* Reads ?expiring= (request-time), so it streams under Suspense. */}
      <Suspense>
        <InventoryView />
      </Suspense>
    </main>
  );
}
