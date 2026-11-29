import { and, eq } from "drizzle-orm";
import { schema } from "@haema/db";
import { defaultExpiry, istDate, type RecordDonationInput, type RecordedDonationDTO } from "@haema/shared";
import { db } from "../../lib/db";
import { AppError } from "../../lib/app-error";
import { audit } from "../../lib/audit";
import { announceStock } from "../inventory-ops";
import { emitAppointmentUpdated } from "../../sockets/emit";
import type { CurrentUser } from "../users";

const { donations, donorProfiles, inventoryUnits, appointments, bloodBanks } = schema;

/**
 * Records a donation in one transaction (CLAUDE.md §6): the donations row, one inventory unit
 * per collected component, the donor's lastDonationDate, and the appointment (if any) → completed.
 */
export async function recordDonation(admin: CurrentUser, input: RecordDonationInput): Promise<RecordedDonationDTO> {
  const donatedAt = new Date(input.donatedAt);
  if (donatedAt > new Date()) throw new AppError(422, "DONATED_IN_FUTURE", "Donation time can't be in the future");

  const [[profile], [bank]] = await Promise.all([
    db.select().from(donorProfiles).where(eq(donorProfiles.userId, input.donorId)).limit(1),
    db.select().from(bloodBanks).where(eq(bloodBanks.id, input.bankId)).limit(1),
  ]);
  if (!profile) throw new AppError(404, "DONOR_NOT_FOUND", "No donor profile for this user");
  if (!bank) throw new AppError(404, "BANK_NOT_FOUND", "Blood bank not found");

  const result = await db.transaction(async (tx) => {
    let appointment: typeof appointments.$inferSelect | undefined;
    if (input.appointmentId) {
      [appointment] = await tx
        .select()
        .from(appointments)
        .where(eq(appointments.id, input.appointmentId))
        .for("update")
        .limit(1);
      if (!appointment || appointment.donorId !== input.donorId || appointment.bankId !== input.bankId) {
        throw new AppError(422, "APPOINTMENT_MISMATCH", "That appointment isn't this donor's at this bank");
      }
      if (appointment.status !== "scheduled") {
        throw new AppError(409, "APPOINTMENT_NOT_SCHEDULED", `The appointment is already ${appointment.status}`);
      }
    }

    const [donation] = await tx
      .insert(donations)
      .values({ donorId: input.donorId, bankId: input.bankId, appointmentId: input.appointmentId, donatedAt, volumeMl: input.volumeMl })
      .returning();
    if (!donation) throw new AppError(500, "DONATION_CREATE_FAILED", "Could not record the donation");

    const units = await tx
      .insert(inventoryUnits)
      .values(
        input.components.map((component) => ({
          bankId: input.bankId,
          bloodGroup: profile.bloodGroup,
          component,
          collectedAt: donatedAt,
          expiresAt: defaultExpiry(component, donatedAt),
          donationId: donation.id,
        })),
      )
      .returning({ id: inventoryUnits.id });

    // Keep the later date if the donor already entered a more recent donation themselves.
    const day = istDate(donatedAt);
    if (!profile.lastDonationDate || profile.lastDonationDate < day) {
      await tx
        .update(donorProfiles)
        .set({ lastDonationDate: day, updatedAt: new Date() })
        .where(eq(donorProfiles.userId, input.donorId));
    }

    let completed: typeof appointments.$inferSelect | undefined;
    if (appointment) {
      [completed] = await tx
        .update(appointments)
        .set({ status: "completed", updatedAt: new Date() })
        .where(and(eq(appointments.id, appointment.id), eq(appointments.status, "scheduled")))
        .returning();
    }

    await audit(tx, {
      actorId: admin.id,
      action: "donation.record",
      entityType: "donation",
      entityId: donation.id,
      details: { donorId: input.donorId, bankId: input.bankId, unitIds: units.map((u) => u.id), appointmentId: input.appointmentId },
    });
    return { donation, units, completed };
  });

  await announceStock([{ bankId: input.bankId, bloodGroup: profile.bloodGroup }]);
  if (result.completed) {
    emitAppointmentUpdated(input.donorId, {
      id: result.completed.id,
      bankId: bank.id,
      bankName: bank.name,
      bankAddress: bank.address,
      startsAt: result.completed.startsAt.toISOString(),
      status: result.completed.status,
      cancellable: false,
      createdAt: result.completed.createdAt.toISOString(),
    });
  }
  return {
    id: result.donation.id,
    donorId: input.donorId,
    bankId: input.bankId,
    donatedAt: result.donation.donatedAt.toISOString(),
    volumeMl: result.donation.volumeMl,
    unitIds: result.units.map((u) => u.id),
  };
}
