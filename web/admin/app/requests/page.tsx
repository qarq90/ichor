import { Suspense } from "react";
import type { Metadata } from "next";
import { RequestsList } from "./requests-list";

export const metadata: Metadata = { title: "Requests · Haema Admin" };

// TODO(ui): page layout pending.
export default function RequestsPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Blood requests</h1>
      <Suspense>
        <RequestsList />
      </Suspense>
    </main>
  );
}
