import {
    BLOOD_GROUPS,
    GENDERS,
    type Availability,
    type BloodGroup,
    type MyDetails,
} from "@haema/shared";
import { and, eq, inArray, schema, sql } from "@haema/db";
import { AppError } from "../lib/app-error";
import { db } from "../lib/db";
import { userIdFor } from "./users";

const { auditLogs, bloodBanks, donorProfiles, healthQuestionnaires, requestResponses, users } = schema;

type BloodGroupStatus =
    | { kind: "self_reported" }
    | { kind: "confirmed"; bankName: string; confirmedOn: string };

/** GET /me/profile. Only ever sent to the person it belongs to. */
export type MyProfile = {
    /** Null until the user saves My details for the first time. */
    details: MyDetails | null;
    /** Taken from the health check so a new donor doesn't answer twice; never saved by itself. */
    suggested: Partial<Pick<MyDetails, "bloodGroup" | "gender">>;
    bloodGroupStatus: BloodGroupStatus;
    lastDonationSetBy: { bankName: string } | null;
    donor: { availability: Availability; openOffers: number } | null;
    phone: { masked: string; verified: boolean } | null;
};

async function bankName(id: string | null): Promise<string | null> {
    if (!id) return null;
    const [bank] = await db.select({ name: bloodBanks.name }).from(bloodBanks).where(eq(bloodBanks.id, id));
    return bank?.name ?? null;
}

/** Blood group and gender from the health check, when they were answered. */
async function suggestedFromHealthCheck(userId: string): Promise<MyProfile["suggested"]> {
    const [row] = await db
        .select({ answers: healthQuestionnaires.answers })
        .from(healthQuestionnaires)
        .where(eq(healthQuestionnaires.userId, userId));
    const suggested: MyProfile["suggested"] = {};
    const group = row?.answers.blood_group;
    if (group === "unknown" || (BLOOD_GROUPS as readonly unknown[]).includes(group)) {
        suggested.bloodGroup = group as MyDetails["bloodGroup"];
    }
    const gender = row?.answers.gender;
    if ((GENDERS as readonly unknown[]).includes(gender)) suggested.gender = gender as MyDetails["gender"];
    return suggested;
}

async function openOffers(userId: string): Promise<number> {
    const [row] = await db
        .select({ n: sql<number>`count(*)::int` })
        .from(requestResponses)
        .where(and(eq(requestResponses.donorId, userId), eq(requestResponses.status, "offered")));
    return row?.n ?? 0;
}

async function buildProfile(userId: string): Promise<MyProfile> {
    const [user] = await db
        .select({ phoneMasked: users.phoneMasked, phoneVerified: users.phoneVerified })
        .from(users)
        .where(eq(users.id, userId));
    const [donor] = await db.select().from(donorProfiles).where(eq(donorProfiles.userId, userId));
    const phone = user?.phoneMasked ? { masked: user.phoneMasked, verified: user.phoneVerified } : null;

    if (!donor) {
        return {
            details: null,
            suggested: await suggestedFromHealthCheck(userId),
            bloodGroupStatus: { kind: "self_reported" },
            lastDonationSetBy: null,
            donor: null,
            phone,
        };
    }

    const confirmedBank = donor.bloodGroupStatus === "bank_confirmed" ? await bankName(donor.bloodGroupConfirmedByBankId) : null;
    const lastDonationBank = await bankName(donor.lastDonationSetByBankId);

    return {
        details: {
            bloodGroup: donor.bloodGroup ?? "unknown",
            dateOfBirth: donor.dateOfBirth,
            gender: donor.gender,
            weightKg: donor.weightKg,
            lastDonationDate: donor.lastDonationDate,
            city: donor.city,
        },
        suggested: {},
        bloodGroupStatus:
            confirmedBank && donor.bloodGroupConfirmedAt
                ? {
                      kind: "confirmed",
                      bankName: confirmedBank,
                      confirmedOn: donor.bloodGroupConfirmedAt.toISOString().slice(0, 10),
                  }
                : { kind: "self_reported" },
        lastDonationSetBy: lastDonationBank ? { bankName: lastDonationBank } : null,
        donor: {
            availability: { available: donor.isAvailable, pausedUntil: donor.pausedUntil },
            openOffers: await openOffers(userId),
        },
        phone,
    };
}

export async function getProfile(clerkId: string): Promise<MyProfile> {
    return buildProfile(await userIdFor(clerkId));
}

/**
 * Saves My details, creating the donor profile on the first save. A changed blood group
 * goes back to self-reported until a bank tests it again; a last donation recorded by a
 * bank can't be overwritten here.
 */
export async function saveDetails(clerkId: string, details: MyDetails): Promise<MyProfile> {
    const userId = await userIdFor(clerkId);
    const [existing] = await db.select().from(donorProfiles).where(eq(donorProfiles.userId, userId));

    const bloodGroup: BloodGroup | null = details.bloodGroup === "unknown" ? null : details.bloodGroup;
    const groupChanged = !existing || existing.bloodGroup !== bloodGroup;
    const groupFields = groupChanged
        ? {
              bloodGroup,
              bloodGroupStatus: bloodGroup ? ("self_reported" as const) : ("unknown" as const),
              bloodGroupConfirmedByBankId: null,
              bloodGroupConfirmedAt: null,
          }
        : {};
    const lastDonationDate = existing?.lastDonationSetByBankId ? existing.lastDonationDate : details.lastDonationDate;

    const values = {
        ...groupFields,
        dateOfBirth: details.dateOfBirth,
        gender: details.gender,
        weightKg: details.weightKg,
        city: details.city,
        lastDonationDate,
    };

    const [row] = existing
        ? await db
              .update(donorProfiles)
              .set({ ...values, updatedAt: new Date() })
              .where(eq(donorProfiles.id, existing.id))
              .returning({ id: donorProfiles.id })
        : await db
              .insert(donorProfiles)
              .values({ userId, bloodGroup, bloodGroupStatus: bloodGroup ? "self_reported" : "unknown", ...values })
              .returning({ id: donorProfiles.id });
    if (!row) throw new Error("Saving the donor profile returned no row.");

    // The action only: health details never go in the audit log.
    await db.insert(auditLogs).values({
        actorId: userId,
        action: existing ? "donor_profile.update" : "donor_profile.create",
        entityType: "donor_profile",
        entityId: row.id,
    });

    return buildProfile(userId);
}

/** The availability switch. Turning it off withdraws offers nobody has confirmed yet. */
export async function saveAvailability(clerkId: string, availability: Availability): Promise<MyProfile> {
    const userId = await userIdFor(clerkId);
    const [row] = await db
        .update(donorProfiles)
        .set({ isAvailable: availability.available, pausedUntil: availability.pausedUntil, updatedAt: new Date() })
        .where(eq(donorProfiles.userId, userId))
        .returning({ id: donorProfiles.id });
    if (!row) throw new AppError(409, "no_donor_profile", "Save your details before setting availability.");

    if (!availability.available) {
        await db
            .update(requestResponses)
            .set({ status: "withdrawn", withdrawnAt: new Date(), updatedAt: new Date() })
            .where(and(eq(requestResponses.donorId, userId), inArray(requestResponses.status, ["offered"])));
    }
    return buildProfile(userId);
}
