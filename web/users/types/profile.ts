import type { Availability, BloodGroup, MyDetails, RequestStatus } from "@haema/shared";

/** Who last set the user's blood group (spec §2.3). */
export type BloodGroupStatus =
    | { kind: "self_reported" }
    | { kind: "confirmed"; bankName: string; confirmedOn: string };

/** GET /me/profile. `donor` is null for users who haven't become donors. */
export type MyProfile = {
    /** Null until the user saves My details for the first time. */
    details: MyDetails | null;
    /** Filled in from the health check for a first save; never saved by itself. */
    suggested: Partial<Pick<MyDetails, "bloodGroup" | "gender">>;
    bloodGroupStatus: BloodGroupStatus;
    /** Set once a bank records a donation; the date is then read-only (P2). */
    lastDonationSetBy: { bankName: string } | null;
    /** Open requests the donor has offered to give for; turning availability off withdraws them. */
    donor: { availability: Availability; openOffers: number } | null;
    phone: { masked: string; verified: boolean } | null;
};

/** GET /me/eligibility, worked out on the server by checkEligibility. */
export type MyEligibility = {
    canDonate: boolean;
    nextEligibleOn: string | null;
    reasons: string[];
};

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

/** One page of a paginated list. */
export type Page<T> = { items: T[]; page: number; totalPages: number };
