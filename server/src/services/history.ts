import { BLOOD_COMPONENT_LABELS, type BloodGroup, type RequestStatus } from "@haema/shared";
import { desc, eq, inArray, schema, sql } from "@haema/db";
import { db } from "../lib/db";
import { userIdFor } from "./users";

const { bloodBanks, bloodRequests, donations, inventoryUnits } = schema;

export const DONATIONS_PAGE_SIZE = 20;

/** A row of GET /me/donations. */
export type DonationRecord = {
    id: string;
    donatedOn: string;
    bankName: string;
    component: string;
    unitsCreated: number;
};

/** A row of GET /me/requests. */
export type MyRequestSummary = {
    id: string;
    patientInitials: string;
    bloodGroup: BloodGroup;
    units: number;
    urgency: "normal" | "urgent" | "critical";
    status: RequestStatus;
    updatedAt: string;
};

/** The day of a moment in India, as YYYY-MM-DD. */
function dayInIndia(at: Date): string {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(at);
}

/**
 * Donations blood banks recorded for this donor, newest first. Each row lists the
 * components its units were split into, e.g. "Packed red cells, Plasma".
 */
export async function listDonations(
    clerkId: string,
    page: number,
): Promise<{ items: DonationRecord[]; page: number; totalPages: number }> {
    const userId = await userIdFor(clerkId);
    const [count] = await db
        .select({ n: sql<number>`count(*)::int` })
        .from(donations)
        .where(eq(donations.donorId, userId));
    const total = count?.n ?? 0;
    const totalPages = Math.max(1, Math.ceil(total / DONATIONS_PAGE_SIZE));
    const current = Math.min(Math.max(1, page), totalPages);

    const rows = await db
        .select({ id: donations.id, donatedAt: donations.donatedAt, bankName: bloodBanks.name })
        .from(donations)
        .innerJoin(bloodBanks, eq(bloodBanks.id, donations.bankId))
        .where(eq(donations.donorId, userId))
        .orderBy(desc(donations.donatedAt))
        .limit(DONATIONS_PAGE_SIZE)
        .offset((current - 1) * DONATIONS_PAGE_SIZE);

    const units = rows.length
        ? await db
              .select({ donationId: inventoryUnits.donationId, component: inventoryUnits.component })
              .from(inventoryUnits)
              .where(inArray(inventoryUnits.donationId, rows.map((r) => r.id)))
        : [];

    const items = rows.map((r) => {
        const own = units.filter((u) => u.donationId === r.id);
        const components = [...new Set(own.map((u) => u.component))].map((c) => BLOOD_COMPONENT_LABELS[c]);
        return {
            id: r.id,
            donatedOn: dayInIndia(r.donatedAt),
            bankName: r.bankName,
            // Before the bank splits it, a donation is whole blood.
            component: components.length ? components.join(", ") : BLOOD_COMPONENT_LABELS.whole_blood,
            unitsCreated: own.length,
        };
    });
    return { items, page: current, totalPages };
}

/** "Riya Mehta" → "R. M."; the full patient name isn't needed in a list. */
function initials(name: string): string {
    return name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 3)
        .map((w) => `${w[0]!.toUpperCase()}.`)
        .join(" ");
}

/** Requests this person raised, most recently changed first. */
export async function listMyRequests(clerkId: string): Promise<MyRequestSummary[]> {
    const userId = await userIdFor(clerkId);
    const rows = await db
        .select({
            id: bloodRequests.id,
            patientName: bloodRequests.patientName,
            bloodGroup: bloodRequests.bloodGroup,
            units: bloodRequests.unitsNeeded,
            urgency: bloodRequests.urgency,
            status: bloodRequests.status,
            updatedAt: bloodRequests.updatedAt,
        })
        .from(bloodRequests)
        .where(eq(bloodRequests.requesterId, userId))
        .orderBy(desc(bloodRequests.updatedAt))
        .limit(50);
    return rows.map((r) => ({
        id: r.id,
        patientInitials: initials(r.patientName),
        bloodGroup: r.bloodGroup,
        units: r.units,
        urgency: r.urgency,
        status: r.status,
        updatedAt: r.updatedAt.toISOString(),
    }));
}
