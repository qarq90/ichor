import type { BloodGroup, ContactMessageStatus, ContactTopic } from "@haema/shared";

/** The shapes the /admin API returns (server/src/services/admin-*.ts and staff.ts). */

export type Paged<T> = { items: T[]; page: number; totalPages: number };

export type ContactMessage = {
    id: string;
    reference: string;
    name: string;
    email: string;
    topic: ContactTopic;
    subject: string;
    message: string;
    status: ContactMessageStatus;
    fromAccount: boolean;
    receivedAt: string;
};

export type ContactInbox = Paged<ContactMessage> & { counts: Record<ContactMessageStatus, number> };

export type Eligibility = { canDonate: boolean; nextEligibleOn: string | null; reasons: string[] };

export type DonorRow = {
    id: string;
    name: string;
    bloodGroup: BloodGroup | null;
    bloodGroupConfirmed: boolean;
    city: string;
    age: number;
    available: boolean;
    lastDonationDate: string | null;
    eligibility: Eligibility;
};

export type DonorDetail = DonorRow & {
    gender: "male" | "female" | "other" | "prefer_not_to_say";
    weightKg: number;
    pausedUntil: string | null;
    healthCheck: {
        outcome: "ok" | "wait" | "cannot_donate";
        answeredOn: string;
        findings: { reason: string; until: string | null }[];
        notes: string[];
    } | null;
    donations: { id: string; donatedOn: string; bankName: string; volumeMl: number }[];
};

export type StaffMe = {
    name: string;
    email: string | null;
    role: { label: string; description: string };
    permissions: string[];
};

export type AuditEntry = { id: string; action: string; entityType: string; entityId: string | null; at: string };
