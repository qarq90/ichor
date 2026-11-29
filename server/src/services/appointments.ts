import { and, count, desc, eq, gt, gte, lt } from "drizzle-orm";
import { parseISO } from "date-fns";
import { schema } from "@haema/db";
import {
  MIN_BOOKING_LEAD_MINUTES,
  bookableDates,
  checkEligibility,
  eligibilityInputFromProfile,
  generateSlots,
  istDate,
  istInstant,
  isOnSlotGrid,
  type AppointmentDTO,
  type BankSlotsDTO,
  type CreateAppointmentInput,
  type PaginationMeta,
  type PaginationQuery,
} from "@haema/shared";
import { db } from "../lib/db";
import { AppError } from "../lib/app-error";
import { emitAppointmentUpdated } from "../sockets/emit";
import { notifyAppointmentBooked } from "./notifications";
import type { CurrentUser } from "./users";

const { appointments, bloodBanks, donorProfiles, users } = schema;
const DAY_MS = 24 * 60 * 60 * 1000;
const hm = (t: string) => t.slice(0, 5); // Postgres time "09:00:00" → "09:00"
const earliestStart = (now: Date) => new Date(now.getTime() + MIN_BOOKING_LEAD_MINUTES * 60_000);

async function findBank(id: string) {
  const [bank] = await db.select().from(bloodBanks).where(eq(bloodBanks.id, id)).limit(1);
  if (!bank) throw new AppError(404, "BANK_NOT_FOUND", "Blood bank not found");
  return bank;
}

function toDTO(
  row: typeof appointments.$inferSelect,
  bank: { name: string; address: string },
  now = new Date(),
): AppointmentDTO {
  return {
    id: row.id,
    bankId: row.bankId,
    bankName: bank.name,
    bankAddress: bank.address,
    startsAt: row.startsAt.toISOString(),
    status: row.status,
    cancellable: row.status === "scheduled" && row.startsAt > now,
    createdAt: row.createdAt.toISOString(),
  };
}

/** Bookable slots for one IST day with remaining capacity. Slots too soon to book are left out. */
export async function getSlots(bankId: string, date: string, now = new Date()): Promise<BankSlotsDTO> {
  const bank = await findBank(bankId);
  const opens = hm(bank.donationOpens);
  const closes = hm(bank.donationCloses);
  if (!bookableDates(now).includes(date)) {
    return { bankId, date, opens, closes, slots: [] };
  }

  const dayStart = istInstant(date, 0);
  const booked = await db
    .select({ startsAt: appointments.startsAt, n: count() })
    .from(appointments)
    .where(
      and(
        eq(appointments.bankId, bankId),
        eq(appointments.status, "scheduled"),
        gte(appointments.startsAt, dayStart),
        lt(appointments.startsAt, new Date(dayStart.getTime() + DAY_MS)),
      ),
    )
    .groupBy(appointments.startsAt);
  const bookedAt = new Map(booked.map((b) => [b.startsAt.getTime(), b.n]));

  const cutoff = earliestStart(now);
  const slots = generateSlots(date, opens, closes)
    .filter((s) => s >= cutoff)
    .map((s) => ({
      startsAt: s.toISOString(),
      capacity: bank.slotCapacity,
      available: Math.max(0, bank.slotCapacity - (bookedAt.get(s.getTime()) ?? 0)),
    }));
  return { bankId, date, opens, closes, slots };
}

export async function bookAppointment(
  user: CurrentUser,
  input: CreateAppointmentInput,
  now = new Date(),
): Promise<AppointmentDTO> {
  const startsAt = new Date(input.startsAt);
  const bank = await findBank(input.bankId);

  if (!bookableDates(now).includes(istDate(startsAt))) {
    throw new AppError(422, "SLOT_OUT_OF_RANGE", "Choose a date within the next 14 days");
  }
  if (!isOnSlotGrid(startsAt, hm(bank.donationOpens), hm(bank.donationCloses))) {
    throw new AppError(422, "SLOT_INVALID", "That time isn't one of this blood bank's donation slots");
  }
  if (startsAt < earliestStart(now)) {
    throw new AppError(422, "SLOT_TOO_SOON", `Book at least ${MIN_BOOKING_LEAD_MINUTES} minutes ahead`);
  }

  const [profile] = await db.select().from(donorProfiles).where(eq(donorProfiles.userId, user.id)).limit(1);
  if (!profile) throw new AppError(409, "PROFILE_REQUIRED", "Complete your donor profile first");

  // Eligibility is judged on the appointment day: a donor still in their waiting period today
  // may book for the day it ends.
  const eligibility = checkEligibility(
    eligibilityInputFromProfile(profile),
    parseISO(istDate(startsAt)),
  );
  if (!eligibility.eligible) {
    throw new AppError(422, "NOT_ELIGIBLE", "You won't be eligible to donate on that day", {
      reasons: eligibility.reasons,
      nextEligibleDate: eligibility.nextEligibleDate?.toISOString(),
    });
  }

  const row = await db.transaction(async (tx) => {
    // Lock the bank (capacity) and the donor (one booking at a time) so concurrent
    // requests can't overbook a slot or double-book a donor.
    await tx.select({ id: bloodBanks.id }).from(bloodBanks).where(eq(bloodBanks.id, bank.id)).for("update");
    await tx.select({ id: users.id }).from(users).where(eq(users.id, user.id)).for("update");

    const [upcoming] = await tx
      .select({ id: appointments.id })
      .from(appointments)
      .where(and(eq(appointments.donorId, user.id), eq(appointments.status, "scheduled"), gt(appointments.startsAt, now)))
      .limit(1);
    if (upcoming) {
      throw new AppError(409, "ALREADY_BOOKED", "You already have an upcoming appointment; cancel it to book another");
    }

    const [taken] = await tx
      .select({ n: count() })
      .from(appointments)
      .where(and(eq(appointments.bankId, bank.id), eq(appointments.startsAt, startsAt), eq(appointments.status, "scheduled")));
    if ((taken?.n ?? 0) >= bank.slotCapacity) throw new AppError(409, "SLOT_FULL", "That slot just filled up; pick another");

    const [created] = await tx.insert(appointments).values({ donorId: user.id, bankId: bank.id, startsAt }).returning();
    if (!created) throw new AppError(500, "APPOINTMENT_CREATE_FAILED", "Could not book the appointment");
    return created;
  });

  const dto = toDTO(row, bank);
  emitAppointmentUpdated(user.id, dto); // after commit
  await notifyAppointmentBooked(user.id, { id: row.id, startsAt: row.startsAt, bankName: bank.name }).catch((err: unknown) =>
    console.error("notify appointment failed:", err instanceof Error ? err.message : "unknown"),
  );
  return dto;
}

export async function listMyAppointments(
  user: CurrentUser,
  { page, pageSize }: PaginationQuery,
): Promise<{ data: AppointmentDTO[]; meta: PaginationMeta }> {
  const where = eq(appointments.donorId, user.id);
  const [rows, [total]] = await Promise.all([
    db
      .select({ a: appointments, bankName: bloodBanks.name, bankAddress: bloodBanks.address })
      .from(appointments)
      .innerJoin(bloodBanks, eq(bloodBanks.id, appointments.bankId))
      .where(where)
      .orderBy(desc(appointments.startsAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ n: count() }).from(appointments).where(where),
  ]);
  return {
    data: rows.map((r) => toDTO(r.a, { name: r.bankName, address: r.bankAddress })),
    meta: { page, pageSize, total: total?.n ?? 0 },
  };
}

export async function cancelAppointment(user: CurrentUser, id: string, now = new Date()): Promise<AppointmentDTO> {
  const [updated] = await db
    .update(appointments)
    .set({ status: "cancelled", updatedAt: new Date() })
    .where(
      and(
        eq(appointments.id, id),
        eq(appointments.donorId, user.id),
        eq(appointments.status, "scheduled"),
        gt(appointments.startsAt, now),
      ),
    )
    .returning();

  if (!updated) {
    const [existing] = await db
      .select({ donorId: appointments.donorId })
      .from(appointments)
      .where(eq(appointments.id, id))
      .limit(1);
    // Someone else's appointment looks the same as a missing one.
    if (!existing || existing.donorId !== user.id) throw new AppError(404, "APPOINTMENT_NOT_FOUND", "Appointment not found");
    throw new AppError(409, "APPOINTMENT_NOT_CANCELLABLE", "Only upcoming scheduled appointments can be cancelled");
  }

  const bank = await findBank(updated.bankId);
  const dto = toDTO(updated, bank);
  emitAppointmentUpdated(user.id, dto);
  return dto;
}
