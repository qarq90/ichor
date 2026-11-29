import { and, asc, count, eq, gte, lt } from "drizzle-orm";
import { schema } from "@haema/db";
import {
  istDate,
  istInstant,
  type AdminAppointmentDTO,
  type AdminAppointmentQuery,
  type PaginationMeta,
  type SetAppointmentStatusInput,
} from "@haema/shared";
import { db } from "../../lib/db";
import { AppError } from "../../lib/app-error";
import { audit } from "../../lib/audit";
import { emitAppointmentUpdated } from "../../sockets/emit";
import { notifyAppointmentChanged } from "../notifications";
import type { CurrentUser } from "../users";

const { appointments, bloodBanks, users, donorProfiles } = schema;
const DAY_MS = 24 * 60 * 60 * 1000;

export async function listAppointments(q: AdminAppointmentQuery): Promise<{ data: AdminAppointmentDTO[]; meta: PaginationMeta }> {
  const date = q.date ?? istDate(new Date());
  const start = istInstant(date, 0);
  const where = and(
    gte(appointments.startsAt, start),
    lt(appointments.startsAt, new Date(start.getTime() + DAY_MS)),
    q.bankId ? eq(appointments.bankId, q.bankId) : undefined,
    q.status ? eq(appointments.status, q.status) : undefined,
  );
  const [rows, [total]] = await Promise.all([
    db
      .select({
        a: appointments,
        bankName: bloodBanks.name,
        firstName: users.firstName,
        email: users.email,
        bloodGroup: donorProfiles.bloodGroup,
      })
      .from(appointments)
      .innerJoin(bloodBanks, eq(bloodBanks.id, appointments.bankId))
      .innerJoin(users, eq(users.id, appointments.donorId))
      .leftJoin(donorProfiles, eq(donorProfiles.userId, appointments.donorId))
      .where(where)
      .orderBy(asc(appointments.startsAt), asc(bloodBanks.name))
      .limit(q.pageSize)
      .offset((q.page - 1) * q.pageSize),
    db.select({ n: count() }).from(appointments).where(where),
  ]);
  return {
    data: rows.map((r) => ({
      id: r.a.id,
      startsAt: r.a.startsAt.toISOString(),
      status: r.a.status,
      bankId: r.a.bankId,
      bankName: r.bankName,
      donor: { id: r.a.donorId, firstName: r.firstName, email: r.email, bloodGroup: r.bloodGroup },
    })),
    meta: { page: q.page, pageSize: q.pageSize, total: total?.n ?? 0 },
  };
}

/** Marks a scheduled appointment missed or cancelled. "Completed" comes only from recording a donation. */
export async function setAppointmentStatus(admin: CurrentUser, id: string, input: SetAppointmentStatusInput): Promise<AdminAppointmentDTO> {
  const updated = await db.transaction(async (tx) => {
    const [u] = await tx
      .update(appointments)
      .set({ status: input.status, updatedAt: new Date() })
      .where(and(eq(appointments.id, id), eq(appointments.status, "scheduled")))
      .returning();
    if (!u) {
      const [exists] = await tx.select({ id: appointments.id }).from(appointments).where(eq(appointments.id, id));
      if (!exists) throw new AppError(404, "APPOINTMENT_NOT_FOUND", "Appointment not found");
      throw new AppError(409, "APPOINTMENT_NOT_SCHEDULED", "Only scheduled appointments can be changed");
    }
    await audit(tx, { actorId: admin.id, action: "appointment.status", entityType: "appointment", entityId: id, details: { status: input.status } });
    return u;
  });

  const [row] = await db
    .select({ bank: bloodBanks, firstName: users.firstName, email: users.email, bloodGroup: donorProfiles.bloodGroup })
    .from(bloodBanks)
    .innerJoin(users, eq(users.id, updated.donorId))
    .leftJoin(donorProfiles, eq(donorProfiles.userId, updated.donorId))
    .where(eq(bloodBanks.id, updated.bankId));
  const bank = row!.bank;

  emitAppointmentUpdated(updated.donorId, {
    id: updated.id,
    bankId: bank.id,
    bankName: bank.name,
    bankAddress: bank.address,
    startsAt: updated.startsAt.toISOString(),
    status: updated.status,
    cancellable: false,
    createdAt: updated.createdAt.toISOString(),
  });
  if (input.status === "cancelled") {
    await notifyAppointmentChanged(updated.donorId, { id: updated.id, startsAt: updated.startsAt, bankName: bank.name }).catch(() => undefined);
  }
  return {
    id: updated.id,
    startsAt: updated.startsAt.toISOString(),
    status: updated.status,
    bankId: bank.id,
    bankName: bank.name,
    donor: { id: updated.donorId, firstName: row!.firstName, email: row!.email, bloodGroup: row!.bloodGroup },
  };
}
