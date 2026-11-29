import { count, desc, eq } from "drizzle-orm";
import { schema } from "@haema/db";
import type { DonationHistoryDTO } from "@haema/shared";
import { db } from "../lib/db";
import type { CurrentUser } from "./users";

const { donations, bloodBanks, inventoryUnits, donorProfiles } = schema;

/** The signed-in donor's recorded donations, newest first. */
export async function getDonationHistory(user: CurrentUser): Promise<DonationHistoryDTO> {
  const units = db
    .select({ donationId: inventoryUnits.donationId, n: count().as("n") })
    .from(inventoryUnits)
    .groupBy(inventoryUnits.donationId)
    .as("units");

  const [rows, [profile]] = await Promise.all([
    db
      .select({
        id: donations.id,
        bankId: donations.bankId,
        bankName: bloodBanks.name,
        donatedAt: donations.donatedAt,
        volumeMl: donations.volumeMl,
        unitsCreated: units.n,
      })
      .from(donations)
      .innerJoin(bloodBanks, eq(bloodBanks.id, donations.bankId))
      .leftJoin(units, eq(units.donationId, donations.id))
      .where(eq(donations.donorId, user.id))
      .orderBy(desc(donations.donatedAt))
      .limit(100),
    db
      .select({ lastDonationDate: donorProfiles.lastDonationDate })
      .from(donorProfiles)
      .where(eq(donorProfiles.userId, user.id))
      .limit(1),
  ]);

  return {
    donations: rows.map((r) => ({
      id: r.id,
      bankId: r.bankId,
      bankName: r.bankName,
      donatedAt: r.donatedAt.toISOString(),
      volumeMl: r.volumeMl,
      unitsCreated: Number(r.unitsCreated ?? 0),
    })),
    totalDonations: rows.length,
    lastDonationDate: profile?.lastDonationDate ?? null,
  };
}
