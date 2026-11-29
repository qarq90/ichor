import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";

// TODO(ui): page layout pending; Clerk's default SignIn styling for now.
export default function SignInPage() {
  return (
    <main className="flex flex-1 items-center justify-center p-4">
      {/* SignIn reads the URL at request time, so it must stream under Suspense. */}
      <Suspense>
        <SignIn />
      </Suspense>
    </main>
  );
}
