import type { Metadata } from "next";
import { FeedList } from "./feed-list";

export const metadata: Metadata = { title: "Requests near you · Haema" };

// TODO(ui): page layout pending.
export default function FeedPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
      <div>
        <h1 className="text-xl font-semibold">Requests you can help with</h1>
        <p className="text-sm">Open requests your blood group is compatible with, nearest first. Updates live.</p>
      </div>
      <FeedList />
    </main>
  );
}
