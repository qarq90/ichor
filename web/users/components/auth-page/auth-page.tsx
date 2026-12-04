import { Suspense, type ReactNode } from "react";

/** Centres a Clerk form (sign in, sign up) in the page area. */
export function AuthPage({ children }: { children: ReactNode }) {
    return (
        <main id="main" className="flex flex-1 items-center justify-center px-5 py-12 sm:px-10">
            {/* Clerk's forms read the URL, which is only known per request, so they stream in. */}
            <Suspense>{children}</Suspense>
        </main>
    );
}
