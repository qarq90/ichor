import { z } from "zod";
import { APPOINTMENT_STATUSES } from "../constants/appointments";

/** Body of POST /api/v1/appointments. */
export const createAppointmentSchema = z.object({
  bankId: z.uuid({ message: "Choose a blood bank" }),
  startsAt: z.iso.datetime({ offset: true, message: "Choose a time slot" }),
});
export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;

/** GET /api/v1/blood-banks/:id/slots?date=YYYY-MM-DD (IST date). */
export const slotQuerySchema = z.object({ date: z.iso.date() });

export type SlotDTO = { startsAt: string; available: number; capacity: number };
export type BankSlotsDTO = { bankId: string; date: string; opens: string; closes: string; slots: SlotDTO[] };

export const appointmentSchema = z.object({
  id: z.uuid(),
  bankId: z.uuid(),
  bankName: z.string(),
  bankAddress: z.string(),
  startsAt: z.string(),
  status: z.enum(APPOINTMENT_STATUSES),
  /** Scheduled and still in the future: decided by the server clock, not the browser's. */
  cancellable: z.boolean(),
  createdAt: z.string(),
});
export type AppointmentDTO = z.infer<typeof appointmentSchema>;
