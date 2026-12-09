import { clerkClient, clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublic = createRouteMatcher(["/sign-in(.*)", "/sso-callback(.*)", "/no-access"]);

/**
 * The admin app is for Haema admins only (CLAUDE.md §7): signed-out visitors go to sign-in,
 * and anyone whose Clerk publicMetadata.role isn't "admin" sees /no-access. The API checks
 * the role again on every call, so this is a convenience, not the only guard.
 */
export default clerkMiddleware(async (auth, req) => {
    if (isPublic(req)) return;
    const { userId, redirectToSignIn } = await auth();
    if (!userId) return redirectToSignIn({ returnBackUrl: req.url });

    const user = await (await clerkClient()).users.getUser(userId);
    if (user.publicMetadata.role !== "admin") {
        return NextResponse.rewrite(new URL("/no-access", req.url));
    }
});

export const config = {
    matcher: [
        // Skip Next.js internals and static files, unless found in search params.
        "/((?!_next|[^?]*\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
        // Always run for API routes.
        "/(api|trpc)(.*)",
    ],
};
