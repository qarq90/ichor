import type { Request, RequestHandler } from "express";
import { z, type ZodType } from "zod";
import {
  adminAppointmentQuerySchema,
  adminRequestQuerySchema,
  dashboardQuerySchema,
  donorDirectoryQuerySchema,
  inventoryQuerySchema,
  type AddInventoryInput,
  type DiscardInventoryInput,
  type IssueInventoryInput,
  type RecordDonationInput,
  type ReserveUnitsInput,
  type ReviewRequestInput,
  type SetAppointmentStatusInput,
} from "@haema/shared";
import { AppError } from "../lib/app-error";
import { currentUser } from "../middleware/auth";
import * as inventory from "../services/admin/inventory";
import * as requests from "../services/admin/requests";
import * as donations from "../services/admin/donations";
import * as appointments from "../services/admin/appointments";
import * as donors from "../services/admin/donors";
import { getDashboard } from "../services/admin/dashboard";

function query<T>(schema: ZodType<T>, req: Request): T {
  const parsed = schema.safeParse(req.query);
  if (!parsed.success) throw new AppError(400, "VALIDATION_ERROR", "Invalid query", z.flattenError(parsed.error));
  return parsed.data;
}

function idParam(req: Request, notFound: string): string {
  const parsed = z.uuid().safeParse(req.params.id);
  if (!parsed.success) throw new AppError(404, notFound, "Not found");
  return parsed.data;
}

export const dashboard: RequestHandler = async (req, res) => {
  res.json({ data: await getDashboard(query(dashboardQuerySchema, req).bankId) });
};

export const listInventory: RequestHandler = async (req, res) => {
  res.json(await inventory.listUnits(query(inventoryQuerySchema, req)));
};
export const addInventory: RequestHandler = async (req, res) => {
  res.status(201).json({ data: await inventory.addUnits(currentUser(res), req.body as AddInventoryInput) });
};
export const issueInventory: RequestHandler = async (req, res) => {
  res.json({ data: await inventory.issueUnits(currentUser(res), req.body as IssueInventoryInput) });
};
export const discardInventory: RequestHandler = async (req, res) => {
  res.json({ data: await inventory.discardUnits(currentUser(res), req.body as DiscardInventoryInput) });
};

export const listRequests: RequestHandler = async (req, res) => {
  res.json(await requests.listRequests(query(adminRequestQuerySchema, req)));
};
export const getRequest: RequestHandler = async (req, res) => {
  res.json({ data: await requests.getRequest(idParam(req, "REQUEST_NOT_FOUND")) });
};
export const reviewRequest: RequestHandler = async (req, res) => {
  res.json({ data: await requests.reviewRequest(currentUser(res), idParam(req, "REQUEST_NOT_FOUND"), req.body as ReviewRequestInput) });
};
export const reserveUnits: RequestHandler = async (req, res) => {
  res.json({ data: await requests.reserveUnits(currentUser(res), idParam(req, "REQUEST_NOT_FOUND"), req.body as ReserveUnitsInput) });
};
export const releaseUnits: RequestHandler = async (req, res) => {
  res.json({ data: await requests.releaseRequestUnits(currentUser(res), idParam(req, "REQUEST_NOT_FOUND")) });
};
export const fulfilRequest: RequestHandler = async (req, res) => {
  res.json({ data: await requests.fulfilRequest(currentUser(res), idParam(req, "REQUEST_NOT_FOUND")) });
};

export const recordDonation: RequestHandler = async (req, res) => {
  res.status(201).json({ data: await donations.recordDonation(currentUser(res), req.body as RecordDonationInput) });
};

export const listAppointments: RequestHandler = async (req, res) => {
  res.json(await appointments.listAppointments(query(adminAppointmentQuerySchema, req)));
};
export const setAppointmentStatus: RequestHandler = async (req, res) => {
  res.json({
    data: await appointments.setAppointmentStatus(currentUser(res), idParam(req, "APPOINTMENT_NOT_FOUND"), req.body as SetAppointmentStatusInput),
  });
};

export const listDonors: RequestHandler = async (req, res) => {
  res.json(await donors.listDonors(query(donorDirectoryQuerySchema, req)));
};
