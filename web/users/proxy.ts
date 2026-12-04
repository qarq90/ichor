import { clerkMiddleware } from "@clerk/nextjs/server";

/**
 * Lets Clerk read the session on every request. Pages that need a signed-in user check
 * for one themselves (see `SignedInOnly`) and show a sign-in prompt instead of
 * redirecting, so a visitor sees where they are and can go back.
 */
export default clerkMiddleware();

export const config = {
    matcher: [
        // Skip Next.js internals and static files, unless found in search params.
        "/((?!_next|[^?]*\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
        // Always run for API routes.
        "/(api|trpc)(.*)",
    ],
};
