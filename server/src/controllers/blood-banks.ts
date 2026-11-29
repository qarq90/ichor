import type { RequestHandler } from "express";
import { z } from "zod";
import { bloodBankSearchSchema } from "@haema/shared";
import { AppError } from "../lib/app-error";
import * as banks from "../services/blood-banks";

export const search: RequestHandler = async (req, res) => {
  const parsed = bloodBankSearchSchema.safeParse(req.query);
  if (!parsed.success) throw new AppError(400, "VALIDATION_ERROR", "Invalid search", z.flattenError(parsed.error));
  res.json(await banks.searchBloodBanks(parsed.data));
};

export const detail: RequestHandler = async (req, res) => {
  const id = z.uuid().safeParse(req.params.id);
  if (!id.success) throw new AppError(404, "BANK_NOT_FOUND", "Blood bank not found");
  res.json({ data: await banks.getBloodBank(id.data) });
};
