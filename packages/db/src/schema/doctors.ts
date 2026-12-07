import { boolean, index, integer, pgTable, smallint, text, time, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { bloodBanks } from "./banks";
import { at, baseColumns } from "./columns";
import { appointmentStatus, consultationMode, weekday } from "./enums";
import { documents } from "./requests";
import { users } from "./users";

/** A doctor people can book, e.g. a haematologist, in person or over video. */
export const doctors = pgTable(
    "doctors",
    {
        ...baseColumns,
        /** The doctor's own Haema account, if they sign in to manage bookings. */
        userId: uuid().references(() => users.id, { onDelete: "set null" }),
        name: text().notNull(),
        specialty: text().notNull(),
        qualifications: text(),
        /** Medical council registration number, checked before the doctor is listed. */
        registrationNumber: text().notNull(),
        /** The bank or hospital they consult at, if it's on Haema. */
        bankId: uuid().references(() => bloodBanks.id, { onDelete: "set null" }),
        clinicName: text(),
        city: text().notNull(),
        bio: text(),
        modes: consultationMode().array().notNull(),
        feeInr: integer(),
        verifiedAt: at(),
        isActive: boolean().notNull().default(true),
    },
    (t) => [uniqueIndex().on(t.registrationNumber), index().on(t.city, t.specialty)],
);

/** When a doctor takes bookings each week, cut into slots of `slotMinutes`. */
export const doctorAvailability = pgTable(
    "doctor_availability",
    {
        ...baseColumns,
        doctorId: uuid()
            .notNull()
            .references(() => doctors.id, { onDelete: "cascade" }),
        weekday: weekday().notNull(),
        startTime: time().notNull(),
        endTime: time().notNull(),
        slotMinutes: smallint().notNull().default(20),
        mode: consultationMode().notNull(),
    },
    (t) => [index().on(t.doctorId, t.weekday)],
);

/** A booked consultation. */
export const doctorAppointments = pgTable(
    "doctor_appointments",
    {
        ...baseColumns,
        doctorId: uuid()
            .notNull()
            .references(() => doctors.id, { onDelete: "restrict" }),
        patientId: uuid()
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        startsAt: at().notNull(),
        endsAt: at().notNull(),
        mode: consultationMode().notNull(),
        status: appointmentStatus().notNull().default("pending"),
        /** Why they're booking, in their words. Medical: never logged. */
        reason: text(),
        /** The video room, created shortly before the call. */
        videoRoomId: text(),
        cancelledAt: at(),
        cancelReason: text(),
    },
    (t) => [index().on(t.doctorId, t.startsAt), index().on(t.patientId, t.startsAt)],
);

/** A prescription from a consultation; the file itself is an encrypted document. */
export const prescriptions = pgTable(
    "prescriptions",
    {
        ...baseColumns,
        doctorAppointmentId: uuid()
            .notNull()
            .references(() => doctorAppointments.id, { onDelete: "cascade" }),
        documentId: uuid().references(() => documents.id, { onDelete: "set null" }),
        notes: text(),
    },
    (t) => [index().on(t.doctorAppointmentId)],
);
