import { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";

// TODO(ui): page layout pending; Clerk's default SignUp styling for now.
export default function SignUpPage() {
  return (
    <main className="flex flex-1 items-center justify-center p-4">
      {/* SignUp reads the URL at request time, so it must stream under Suspense. */}
      <Suspense>
        <SignUp />
      </Suspense>
    </main>
  );
}
