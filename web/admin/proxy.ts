import { NextResponse } from "next/server";
import { clerkClient, clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPublicRoute = createRouteMatcher(["/sign-in(.*)", "/forbidden"]);

// Edge guard (CLAUDE.md §7): non-admins never reach admin pages. The API re-checks every call.
// Roles live in Clerk publicMetadata; cache lookups briefly so navigation doesn't call Clerk each time.
const ROLE_TTL_MS = 60_000;
const roleCache = new Map<string, { admin: boolean; at: number }>();

async function isAdmin(userId: string): Promise<boolean> {
  const hit = roleCache.get(userId);
  if (hit && Date.now() - hit.at < ROLE_TTL_MS) return hit.admin;
  const user = await (await clerkClient()).users.getUser(userId);
  const admin = (user.publicMetadata as { role?: unknown }).role === "admin";
  roleCache.set(userId, { admin, at: Date.now() });
  return admin;
}

export default clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) return;
  const { userId } = await auth.protect();
  if (!(await isAdmin(userId))) {
    return NextResponse.rewrite(new URL("/forbidden", req.url));
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
