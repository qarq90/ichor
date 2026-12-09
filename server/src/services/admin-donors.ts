import type { BloodGroup, DonorSearch, HealthOutcome } from "@haema/shared";
import { and, desc, eq, ilike, inArray, isNull, or, schema, sql } from "@haema/db";
import { AppError } from "../lib/app-error";
import { db } from "../lib/db";
import { combineEligibility, type MyEligibility } from "./eligibility";
import { todayInIndia } from "./health";
import { userIdFor } from "./users";

const { auditLogs, bloodBanks, donations, donorProfiles, healthQuestionnaires, users } = schema;

export const DONORS_PAGE_SIZE = 25;

/** A row of the donor directory. No phone, email or exact location (CLAUDE.md §13). */
export type DonorRow = {
    id: string;
    name: string;
    bloodGroup: BloodGroup | null;
    bloodGroupConfirmed: boolean;
    city: string;
    age: number;
    available: boolean;
    lastDonationDate: string | null;
    eligibility: MyEligibility;
};

export type DonorDetail = DonorRow & {
    gender: string;
    weightKg: number;
    pausedUntil: string | null;
    healthCheck: {
        outcome: HealthOutcome;
        answeredOn: string;
        findings: { reason: string; until: string | null }[];
        notes: string[];
    } | null;
    donations: { id: string; donatedOn: string; bankName: string; volumeMl: number }[];
};

function ageOn(dob: string, today: string): number {
    const [by = 0, bm = 0, bd = 0] = dob.split("-").map(Number);
    const [ty = 0, tm = 0, td = 0] = today.split("-").map(Number);
    return ty - by - (tm < bm || (tm === bm && td < bd) ? 1 : 0);
}

/** Paused donors are unavailable until the day after their pause ends. */
function isAvailable(row: { isAvailable: boolean; pausedUntil: string | null }, today: string): boolean {
    return row.isAvailable && !(row.pausedUntil && row.pausedUntil >= today);
}

function dayInIndia(at: Date): string {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(at);
}

/** `%` and `_` typed by staff are searched for literally. */
function like(text: string): string {
    return `%${text.replace(/[\%_]/g, (c) => `\${c}`)}%`;
}

const donorColumns = {
    id: users.id,
    firstName: users.firstName,
    lastName: users.lastName,
    bloodGroup: donorProfiles.bloodGroup,
    bloodGroupStatus: donorProfiles.bloodGroupStatus,
    city: donorProfiles.city,
    dateOfBirth: donorProfiles.dateOfBirth,
    gender: donorProfiles.gender,
    weightKg: donorProfiles.weightKg,
    lastDonationDate: donorProfiles.lastDonationDate,
    isAvailable: donorProfiles.isAvailable,
    pausedUntil: donorProfiles.pausedUntil,
};

type DonorJoin = {
    id: string;
    firstName: string;
    lastName: string | null;
    bloodGroup: BloodGroup | null;
    bloodGroupStatus: "unknown" | "self_reported" | "bank_confirmed";
    city: string;
    dateOfBirth: string;
    gender: "male" | "female" | "other" | "prefer_not_to_say";
    weightKg: number;
    lastDonationDate: string | null;
    isAvailable: boolean;
    pausedUntil: string | null;
};

function toRow(r: DonorJoin, health: Parameters<typeof combineEligibility>[1], today: string): DonorRow {
    return {
        id: r.id,
        name: [r.firstName, r.lastName].filter(Boolean).join(" "),
        bloodGroup: r.bloodGroup,
        bloodGroupConfirmed: r.bloodGroupStatus === "bank_confirmed",
        city: r.city,
        age: ageOn(r.dateOfBirth, today),
        available: isAvailable(r, today),
        lastDonationDate: r.lastDonationDate,
        eligibility: combineEligibility(r, health, today),
    };
}

/** The donor directory: people with a donor profile, filtered by name, group and city. */
export async function searchDonors(
    search: DonorSearch,
): Promise<{ items: DonorRow[]; page: number; totalPages: number; total: number }> {
    const today = todayInIndia();
    const filters = [isNull(users.deletedAt)];
    if (search.q) {
        filters.push(or(ilike(users.firstName, like(search.q)), ilike(users.lastName, like(search.q)))!);
    }
    if (search.bloodGroup) filters.push(eq(donorProfiles.bloodGroup, search.bloodGroup));
    if (search.city) filters.push(ilike(donorProfiles.city, like(search.city)));
    const where = and(...filters);

    const [count] = await db
        .select({ n: sql<number>`count(*)::int` })
        .from(donorProfiles)
        .innerJoin(users, eq(users.id, donorProfiles.userId))
        .where(where);
    const total = count?.n ?? 0;
    const totalPages = Math.max(1, Math.ceil(total / DONORS_PAGE_SIZE));
    const page = Math.min(search.page, totalPages);

    const rows = await db
        .select(donorColumns)
        .from(donorProfiles)
        .innerJoin(users, eq(users.id, donorProfiles.userId))
        .where(where)
        .orderBy(users.firstName, users.lastName)
        .limit(DONORS_PAGE_SIZE)
        .offset((page - 1) * DONORS_PAGE_SIZE);

    const checks = rows.length
        ? await db
              .select({ userId: healthQuestionnaires.userId, result: healthQuestionnaires.result })
              .from(healthQuestionnaires)
              .where(inArray(healthQuestionnaires.userId, rows.map((r) => r.id)))
        : [];
    const healthOf = new Map(checks.map((c) => [c.userId, c.result]));

    return { items: rows.map((r) => toRow(r, healthOf.get(r.id) ?? null, today)), page, totalPages, total };
}

/**
 * One donor's record for bank staff: details, eligibility, health check result (not the raw
 * answers) and donations. Each view is audited, since it shows medical details.
 */
export async function getDonor(actorClerkId: string, donorId: string): Promise<DonorDetail> {
    const actorId = await userIdFor(actorClerkId);
    const today = todayInIndia();
    const [row] = await db
        .select(donorColumns)
        .from(donorProfiles)
        .innerJoin(users, eq(users.id, donorProfiles.userId))
        .where(and(eq(users.id, donorId), isNull(users.deletedAt)));
    if (!row) throw new AppError(404, "not_found", "That donor doesn't exist.");

    const [check] = await db.select().from(healthQuestionnaires).where(eq(healthQuestionnaires.userId, donorId));
    const history = await db
        .select({ id: donations.id, donatedAt: donations.donatedAt, bankName: bloodBanks.name, volumeMl: donations.volumeMl })
        .from(donations)
        .innerJoin(bloodBanks, eq(bloodBanks.id, donations.bankId))
        .where(eq(donations.donorId, donorId))
        .orderBy(desc(donations.donatedAt))
        .limit(20);

    await db.insert(auditLogs).values({ actorId, action: "donor.view", entityType: "user", entityId: donorId });

    return {
        ...toRow(row, check?.result ?? null, today),
        gender: row.gender,
        weightKg: row.weightKg,
        pausedUntil: row.pausedUntil,
        healthCheck: check
            ? {
                  outcome: check.outcome,
                  answeredOn: check.answeredOn,
                  findings: check.result.findings.map((f) => ({ reason: f.reason, until: f.until ?? null })),
                  notes: check.result.notes.map((n) => n.reason),
              }
            : null,
        donations: history.map((d) => ({
            id: d.id,
            donatedOn: dayInIndia(d.donatedAt),
            bankName: d.bankName,
            volumeMl: d.volumeMl,
        })),
    };
}
