import type { RequestHandler } from "express";
import { z } from "zod";
import { paginationQuerySchema, slotQuerySchema, type CreateAppointmentInput } from "@haema/shared";
import { AppError } from "../lib/app-error";
import { currentUser } from "../middleware/auth";
import * as appointments from "../services/appointments";

export const slots: RequestHandler = async (req, res) => {
  const id = z.uuid().safeParse(req.params.id);
  if (!id.success) throw new AppError(404, "BANK_NOT_FOUND", "Blood bank not found");
  const q = slotQuerySchema.safeParse(req.query);
  if (!q.success) throw new AppError(400, "VALIDATION_ERROR", "Send ?date=YYYY-MM-DD", z.flattenError(q.error));
  res.json({ data: await appointments.getSlots(id.data, q.data.date) });
};

export const book: RequestHandler = async (req, res) => {
  res.status(201).json({ data: await appointments.bookAppointment(currentUser(res), req.body as CreateAppointmentInput) });
};

export const listMine: RequestHandler = async (req, res) => {
  const q = paginationQuerySchema.safeParse(req.query);
  if (!q.success) throw new AppError(400, "VALIDATION_ERROR", "Invalid pagination", z.flattenError(q.error));
  res.json(await appointments.listMyAppointments(currentUser(res), q.data));
};

export const cancel: RequestHandler = async (req, res) => {
  const id = z.uuid().safeParse(req.params.id);
  if (!id.success) throw new AppError(404, "APPOINTMENT_NOT_FOUND", "Appointment not found");
  res.json({ data: await appointments.cancelAppointment(currentUser(res), id.data) });
};
