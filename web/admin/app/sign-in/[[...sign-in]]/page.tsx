import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";

// Admin accounts are created by promoting existing users, so there is no sign-up page here.
// TODO(ui): page layout pending.
export default function SignInPage() {
  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <Suspense>
        <SignIn />
      </Suspense>
    </main>
  );
}
