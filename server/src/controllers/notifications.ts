import type { RequestHandler } from "express";
import { z } from "zod";
import { paginationQuerySchema, type PushTokenInput } from "@haema/shared";
import { AppError } from "../lib/app-error";
import { currentUser } from "../middleware/auth";
import * as notifications from "../services/notifications";
import { getDonationHistory } from "../services/donations";

export const list: RequestHandler = async (req, res) => {
  const q = paginationQuerySchema.safeParse(req.query);
  if (!q.success) throw new AppError(400, "VALIDATION_ERROR", "Invalid pagination", z.flattenError(q.error));
  res.json(await notifications.listNotifications(currentUser(res), q.data));
};

export const unread: RequestHandler = async (_req, res) => {
  res.json({ data: await notifications.unreadCount(currentUser(res)) });
};

export const markRead: RequestHandler = async (req, res) => {
  const id = z.uuid().safeParse(req.params.id);
  if (!id.success) throw new AppError(404, "NOTIFICATION_NOT_FOUND", "Notification not found");
  res.json({ data: await notifications.markRead(currentUser(res), id.data) });
};

export const markAllRead: RequestHandler = async (_req, res) => {
  res.json({ data: await notifications.markAllRead(currentUser(res)) });
};

export const registerPushToken: RequestHandler = async (req, res) => {
  await notifications.registerPushToken(currentUser(res), req.body as PushTokenInput);
  res.status(204).end();
};

export const removePushToken: RequestHandler = async (req, res) => {
  const token = z.string().min(1).max(200).safeParse(req.params.token);
  if (token.success) await notifications.removePushToken(currentUser(res), token.data);
  res.status(204).end();
};

export const donations: RequestHandler = async (_req, res) => {
  res.json({ data: await getDonationHistory(currentUser(res)) });
};
