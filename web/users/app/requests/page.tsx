import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MyRequestsList } from "./my-requests-list";

export const metadata: Metadata = { title: "My requests · Haema" };

// TODO(ui): page layout pending.
export default function MyRequestsPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">My requests</h1>
        <Button nativeButton={false} render={<Link href="/requests/new" />}>
          Request blood
        </Button>
      </div>
      <MyRequestsList />
    </main>
  );
}
