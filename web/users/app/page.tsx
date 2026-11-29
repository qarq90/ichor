import { Suspense } from "react";
import Link from "next/link";
import { Show } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

// TODO(ui): landing / home screen design pending.
export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-col gap-4 p-4">
      <h1 className="text-2xl font-semibold">Haema</h1>
      <p>Connect blood donors, people who need blood, and blood banks.</p>
      <div className="flex gap-2">
        <Button variant="outline" nativeButton={false} render={<Link href="/eligibility" />}>
          Can I donate?
        </Button>
        {/* Auth state is request-time data, so it streams in under Suspense. */}
        <Suspense>
          <Show when="signed-out">
            <Button nativeButton={false} render={<Link href="/sign-up" />}>Become a donor</Button>
          </Show>
          <Show when="signed-in">
            <Button nativeButton={false} render={<Link href="/profile" />}>My profile</Button>
          </Show>
        </Suspense>
      </div>
    </main>
  );
}
