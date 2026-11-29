import { Suspense } from "react";
import { SignOutButton } from "@clerk/nextjs";

// TODO(ui): page design pending.
export default function ForbiddenPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-3 p-6">
      <h1 className="text-xl font-semibold">Admins only</h1>
      <p className="text-sm">
        This account isn&apos;t a blood bank admin. Ask a Haema administrator to set your role, or sign in with an admin
        account.
      </p>
      <Suspense>
        <SignOutButton>
          <button type="button" className="w-fit border px-3 py-1 text-sm">
            Sign out
          </button>
        </SignOutButton>
      </Suspense>
    </main>
  );
}
