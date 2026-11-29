import { clerkClient } from "@clerk/express";
import { eq } from "drizzle-orm";
import { schema } from "@haema/db";
import type { AvailabilityInput, DonorProfileDTO, DonorProfileInput, MeDTO, Role } from "@haema/shared";
import { db } from "../lib/db";
import { AppError } from "../lib/app-error";

const { users, donorProfiles } = schema;

export type CurrentUser = typeof users.$inferSelect;

function roleFromMetadata(metadata: unknown): Role {
  const role = (metadata as { role?: unknown } | null)?.role;
  return role === "admin" ? "admin" : "user";
}

/**
 * Returns the DB user for a Clerk user, creating it on first sight (CLAUDE.md §7).
 * Role comes from Clerk publicMetadata — never from the client.
 */
export async function getOrCreateUser(clerkId: string): Promise<CurrentUser> {
  const [existing] = await db.select().from(users).where(eq(users.clerkId, clerkId)).limit(1);
  if (existing) return existing;

  const clerkUser = await clerkClient.users.getUser(clerkId);
  await db
    .insert(users)
    .values({
      clerkId,
      email: clerkUser.primaryEmailAddress?.emailAddress ?? null,
      firstName: clerkUser.firstName,
      role: roleFromMetadata(clerkUser.publicMetadata),
    })
    // Two first requests can race; the unique clerk_id keeps one row.
    .onConflictDoNothing({ target: users.clerkId });

  const [created] = await db.select().from(users).where(eq(users.clerkId, clerkId)).limit(1);
  if (!created) throw new AppError(500, "USER_CREATE_FAILED", "Could not create user");
  roleCheckedAt.set(created.id, Date.now());
  return created;
}

// Clerk publicMetadata is the source of truth for roles; the DB copy is refreshed at most
// this often per user so promotions/demotions apply within a minute without a Clerk call per request.
const ROLE_TTL_MS = 60_000;
const roleCheckedAt = new Map<string, number>();

/** Returns the user with an up-to-date role, re-reading Clerk if the cached check is stale. */
export async function refreshRole(user: CurrentUser): Promise<CurrentUser> {
  const last = roleCheckedAt.get(user.id) ?? 0;
  if (Date.now() - last < ROLE_TTL_MS) return user;

  const clerkUser = await clerkClient.users.getUser(user.clerkId);
  roleCheckedAt.set(user.id, Date.now());
  const role = roleFromMetadata(clerkUser.publicMetadata);
  if (role === user.role) return user;

  const [updated] = await db
    .update(users)
    .set({ role, updatedAt: new Date() })
    .where(eq(users.id, user.id))
    .returning();
  return updated ?? { ...user, role };
}

function toProfileDTO(row: typeof donorProfiles.$inferSelect): DonorProfileDTO {
  return {
    bloodGroup: row.bloodGroup,
    dateOfBirth: row.dateOfBirth,
    gender: row.gender,
    weightKg: row.weightKg,
    city: row.city,
    latitude: row.latitude,
    longitude: row.longitude,
    lastDonationDate: row.lastDonationDate,
    isAvailable: row.isAvailable,
  };
}

async function findProfile(userId: string) {
  const [row] = await db.select().from(donorProfiles).where(eq(donorProfiles.userId, userId)).limit(1);
  return row ?? null;
}

export async function getMe(current: CurrentUser): Promise<MeDTO> {
  // Admin apps read the role from here, so serve a fresh one.
  const user = await refreshRole(current);
  const profile = await findProfile(user.id);
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    role: user.role,
    profile: profile ? toProfileDTO(profile) : null,
  };
}

/** Creates or replaces the signed-in user's own donor profile. */
export async function upsertProfile(user: CurrentUser, input: DonorProfileInput): Promise<DonorProfileDTO> {
  const values = {
    bloodGroup: input.bloodGroup,
    dateOfBirth: input.dateOfBirth,
    gender: input.gender,
    weightKg: input.weightKg,
    city: input.city,
    latitude: input.latitude,
    longitude: input.longitude,
    lastDonationDate: input.lastDonationDate,
  };
  const [row] = await db
    .insert(donorProfiles)
    .values({ userId: user.id, ...values })
    .onConflictDoUpdate({ target: donorProfiles.userId, set: { ...values, updatedAt: new Date() } })
    .returning();
  if (!row) throw new AppError(500, "PROFILE_SAVE_FAILED", "Could not save profile");
  return toProfileDTO(row);
}

export async function setAvailability(user: CurrentUser, input: AvailabilityInput): Promise<DonorProfileDTO> {
  const [row] = await db
    .update(donorProfiles)
    .set({ isAvailable: input.isAvailable, updatedAt: new Date() })
    .where(eq(donorProfiles.userId, user.id))
    .returning();
  if (!row) throw new AppError(409, "PROFILE_REQUIRED", "Complete your donor profile first");
  return toProfileDTO(row);
}
