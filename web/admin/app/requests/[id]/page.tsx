import { Suspense } from "react";
import type { Metadata } from "next";
import { RequestDetail } from "./request-detail";

export const metadata: Metadata = { title: "Request · Haema Admin" };

// TODO(ui): page layout pending.
export default function AdminRequestPage({ params }: PageProps<"/requests/[id]">) {
  return (
    <main className="mx-auto w-full max-w-4xl p-4">
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <RequestDetail params={params} />
      </Suspense>
    </main>
  );
}
