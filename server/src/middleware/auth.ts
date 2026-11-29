import type { RequestHandler, Response } from "express";
import { getAuth } from "@clerk/express";
import type { Role } from "@haema/shared";
import { AppError } from "../lib/app-error";
import { getOrCreateUser, refreshRole, type CurrentUser } from "../services/users";

type Locals = { user?: CurrentUser };

/** Verifies the Clerk Bearer token and loads (or creates) the DB user into res.locals.user. */
export function requireAuth(): RequestHandler {
  return async (req, res, next) => {
    const { userId } = getAuth(req);
    if (!userId) {
      next(new AppError(401, "UNAUTHENTICATED", "Sign in required"));
      return;
    }
    (res.locals as Locals).user = await getOrCreateUser(userId);
    next();
  };
}

/**
 * Must run after requireAuth(). The role comes from Clerk publicMetadata (refreshed at most
 * once a minute), never from the request.
 */
export function requireRole(role: Role): RequestHandler {
  return async (_req, res, next) => {
    const user = await refreshRole(currentUser(res));
    (res.locals as Locals).user = user;
    if (user.role !== role) {
      next(new AppError(403, "FORBIDDEN", "You do not have access to this resource"));
      return;
    }
    next();
  };
}

export function currentUser(res: Response): CurrentUser {
  const user = (res.locals as Locals).user;
  // Only reachable if a route forgot requireAuth(): a programming error, not a client one.
  if (!user) throw new Error("currentUser() called without requireAuth()");
  return user;
}
