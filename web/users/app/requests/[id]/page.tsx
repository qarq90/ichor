import { Suspense } from "react";
import type { Metadata } from "next";
import { RequestDetail } from "./request-detail";

export const metadata: Metadata = { title: "Blood request · Haema" };

// TODO(ui): page layout pending.
export default function RequestPage({ params }: PageProps<"/requests/[id]">) {
  return (
    <main className="mx-auto w-full max-w-2xl p-4">
      {/* The id is request-time data, so the detail streams in under Suspense. */}
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <RequestDetail params={params} />
      </Suspense>
    </main>
  );
}
