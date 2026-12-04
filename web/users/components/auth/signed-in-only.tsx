import { Suspense, type ReactNode } from "react";
import { auth } from "@clerk/nextjs/server";
import { SignInPrompt } from "@/components/empty-state/sign-in-prompt";

type Prompt = {
    /** This page's path, where the visitor lands after signing in. */
    returnTo: string;
    title: string;
    description: string;
};

async function Gate({ prompt, children }: { prompt: Prompt; children: ReactNode }) {
    const { userId } = await auth();
    if (userId) return children;
    return (
        <main id="main" className="flex flex-1 items-center px-5 sm:px-10">
            <SignInPrompt {...prompt} size="lg" headingLevel={1} showBack />
        </main>
    );
}

/**
 * Shows the page to signed-in users only. Anyone else sees an illustration with
 * "Go back", "Sign in" and "Create an account" instead of being redirected. Anything
 * private must be fetched inside `children`, so it never loads for a signed-out visitor.
 */
export function SignedInOnly({ prompt, children }: { prompt: Prompt; children: ReactNode }) {
    return (
        // The session is read per request, so the page waits for it rather than prerendering.
        <Suspense fallback={null}>
            <Gate prompt={prompt}>{children}</Gate>
        </Suspense>
    );
}
