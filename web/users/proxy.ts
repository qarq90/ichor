import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Everything outside these routes requires a signed-in user.
// This is only an optimistic edge check; the API re-verifies every request.
const isPublicRoute = createRouteMatcher(["/", "/eligibility", "/blood-banks(.*)", "/sign-in(.*)", "/sign-up(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Skip Next internals and static files unless they appear in search params.
    "/((?!_next|[^?]*\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
