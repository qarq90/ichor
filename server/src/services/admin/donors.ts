import { and, asc, eq, ilike, or, sql } from "drizzle-orm";
import { schema } from "@haema/db";
import {
  checkEligibility,
  eligibilityInputFromProfile,
  type DonorDirectoryEntryDTO,
  type DonorDirectoryQuery,
  type PaginationMeta,
} from "@haema/shared";
import { db } from "../../lib/db";

const { donorProfiles, users } = schema;

// Eligibility is computed by the shared rules in JS, so the filtered set is loaded, then paged.
// Fine at MVP scale; move the interval rule into SQL if the directory grows past this.
const MAX_SCAN = 2000;

/** Escapes LIKE wildcards so a search for "50%" matches literally. */
const likeTerm = (s: string) => `%${s.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

export async function listDonors(q: DonorDirectoryQuery): Promise<{ data: DonorDirectoryEntryDTO[]; meta: PaginationMeta }> {
  const rows = await db
    .select({ p: donorProfiles, firstName: users.firstName, email: users.email })
    .from(donorProfiles)
    .innerJoin(users, eq(users.id, donorProfiles.userId))
    .where(
      and(
        q.userId ? eq(donorProfiles.userId, q.userId) : undefined,
        q.bloodGroup ? eq(donorProfiles.bloodGroup, q.bloodGroup) : undefined,
        q.city ? sql`lower(${donorProfiles.city}) = lower(${q.city})` : undefined,
        q.available ? eq(donorProfiles.isAvailable, q.available === "true") : undefined,
        q.q ? or(ilike(users.firstName, likeTerm(q.q)), ilike(users.email, likeTerm(q.q))) : undefined,
      ),
    )
    .orderBy(asc(users.firstName), asc(users.email))
    .limit(MAX_SCAN);

  const today = new Date();
  const entries: DonorDirectoryEntryDTO[] = rows.map(({ p, firstName, email }) => {
    const e = checkEligibility(eligibilityInputFromProfile(p), today);
    return {
      userId: p.userId,
      firstName,
      email,
      bloodGroup: p.bloodGroup,
      city: p.city,
      isAvailable: p.isAvailable,
      lastDonationDate: p.lastDonationDate,
      eligible: e.eligible,
      reasons: e.reasons,
      nextEligibleDate: e.nextEligibleDate?.toISOString() ?? null,
    };
  });
  const filtered = q.eligible ? entries.filter((e) => e.eligible === (q.eligible === "true")) : entries;
  const start = (q.page - 1) * q.pageSize;
  return {
    data: filtered.slice(start, start + q.pageSize),
    meta: { page: q.page, pageSize: q.pageSize, total: filtered.length },
  };
}
