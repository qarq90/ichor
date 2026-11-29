import type { Request, RequestHandler } from "express";
import { z } from "zod";
import { paginationQuerySchema, type CreateBloodRequestInput } from "@haema/shared";
import { AppError } from "../lib/app-error";
import { currentUser } from "../middleware/auth";
import * as requests from "../services/requests";

const idParam = (req: Request): string => {
  const parsed = z.uuid().safeParse(req.params.id);
  // A malformed id can't exist, so answer like any other missing request.
  if (!parsed.success) throw new AppError(404, "REQUEST_NOT_FOUND", "Request not found");
  return parsed.data;
};

const pagination = (req: Request) => {
  const parsed = paginationQuerySchema.safeParse(req.query);
  if (!parsed.success) throw new AppError(400, "VALIDATION_ERROR", "Invalid pagination", z.flattenError(parsed.error));
  return parsed.data;
};

export const create: RequestHandler = async (req, res) => {
  res.status(201).json({ data: await requests.createRequest(currentUser(res), req.body as CreateBloodRequestInput) });
};

export const listMine: RequestHandler = async (req, res) => {
  res.json(await requests.listMyRequests(currentUser(res), pagination(req)));
};

export const feed: RequestHandler = async (req, res) => {
  res.json(await requests.listFeed(currentUser(res), pagination(req)));
};

export const detail: RequestHandler = async (req, res) => {
  res.json({ data: await requests.getRequestDetail(currentUser(res), idParam(req)) });
};

export const cancel: RequestHandler = async (req, res) => {
  res.json({ data: await requests.cancelRequest(currentUser(res), idParam(req)) });
};

export const uploadDocument: RequestHandler = async (req, res) => {
  // express.raw() only fills req.body for allowed Content-Types.
  if (!Buffer.isBuffer(req.body)) {
    throw new AppError(415, "FILE_TYPE_NOT_ALLOWED", "Only PDF, JPEG and PNG files are allowed");
  }
  res.json({ data: await requests.attachDocument(currentUser(res), idParam(req), req.body) });
};

export const downloadDocument: RequestHandler = async (req, res) => {
  const { bytes, mimeType } = await requests.readDocument(currentUser(res), idParam(req));
  const ext = mimeType === "application/pdf" ? "pdf" : mimeType === "image/png" ? "png" : "jpg";
  res
    .set({
      "Content-Type": mimeType,
      "Content-Disposition": `inline; filename="request-document.${ext}"`,
      // Health document: never cache in browsers or proxies.
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    })
    .send(bytes);
};

export const respond: RequestHandler = async (req, res) => {
  res.json({ data: await requests.respondToRequest(currentUser(res), idParam(req)) });
};

export const withdraw: RequestHandler = async (req, res) => {
  res.json({ data: await requests.withdrawResponse(currentUser(res), idParam(req)) });
};
