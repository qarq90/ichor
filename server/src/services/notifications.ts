import { and, count, desc, eq, inArray, ne, sql } from "drizzle-orm";
import { format, parseISO } from "date-fns";
import { schema } from "@haema/db";
import {
  COMPONENT_LABELS,
  PUSH_REQUEST_URGENCIES,
  compatibleDonorsForComponent,
  istDate,
  istTime,
  type BloodGroup,
  type Component,
  type NotificationDTO,
  type NotificationType,
  type PaginationMeta,
  type PaginationQuery,
  type PushTokenInput,
  type UnreadCountDTO,
  type Urgency,
} from "@haema/shared";
import { db } from "../lib/db";
import { AppError } from "../lib/app-error";
import { sendPushes, tokensFor } from "../lib/push";
import { emitNotificationNew } from "../sockets/emit";
import type { CurrentUser } from "./users";

const { notifications, pushTokens, donorProfiles } = schema;
type Row = typeof notifications.$inferSelect;

const toDTO = (r: Row): NotificationDTO => ({
  id: r.id,
  type: r.type,
  title: r.title,
  body: r.body,
  link: r.link,
  read: r.read,
  createdAt: r.createdAt.toISOString(),
});

type NewNotification = {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  link: string;
  entityId: string;
};

/** Persists, then emits notification:new to each user (CLAUDE.md §10: offline users see it later). */
async function persistAndEmit(items: NewNotification[]): Promise<Row[]> {
  if (items.length === 0) return [];
  const rows = await db.insert(notifications).values(items).returning();
  for (const r of rows) emitNotificationNew(r.userId, toDTO(r));
  return rows;
}

/** Push without blocking the caller. */
function pushLater(userIds: string[], message: { title: string; body: string; link: string }) {
  void (async () => {
    const tokens = await tokensFor(userIds);
    await sendPushes(tokens.map((to) => ({ to, title: message.title, body: message.body, data: { link: message.link } })));
  })().catch((err: unknown) => console.error("push: failed:", err instanceof Error ? err.message : "unknown"));
}

// ---------- events ----------

export async function notifyRequestNew(request: {
  id: string;
  requesterId: string;
  bloodGroup: BloodGroup;
  component: Component;
  unitsNeeded: number;
  urgency: Urgency;
  hospitalName: string;
  city: string;
}): Promise<number> {
  // Same audience as the socket alert: compatible, available donors in the same city.
  const donors = await db
    .select({ userId: donorProfiles.userId })
    .from(donorProfiles)
    .where(
      and(
        inArray(donorProfiles.bloodGroup, compatibleDonorsForComponent(request.bloodGroup, request.component)),
        sql`lower(${donorProfiles.city}) = lower(${request.city})`,
        eq(donorProfiles.isAvailable, true),
        ne(donorProfiles.userId, request.requesterId),
      ),
    );
  const userIds = donors.map((d) => d.userId);

  const urgent = request.urgency !== "normal";
  const prefix = urgent ? `${request.urgency === "critical" ? "Critical" : "Urgent"}: ` : "";
  const link = `/requests/${request.id}`;
  const units = `${request.unitsNeeded} ${request.unitsNeeded === 1 ? "unit" : "units"}`;
  await persistAndEmit(
    userIds.map((userId) => ({
      userId,
      type: "request_new",
      title: `${prefix}${request.bloodGroup} blood needed in ${request.city}`,
      body: `${units} of ${COMPONENT_LABELS[request.component].toLowerCase()} at ${request.hospitalName}. See if you can help.`,
      link,
      entityId: request.id,
    })),
  );

  if ((PUSH_REQUEST_URGENCIES as readonly string[]).includes(request.urgency)) {
    // Off-device text: no hospital, patient or contact details.
    pushLater(userIds, {
      title: `${prefix}${request.bloodGroup} blood needed`,
      body: `A compatible request in ${request.city}. Open Haema to help.`,
      link,
    });
  }
  return userIds.length;
}

export async function notifyResponseNew(request: { id: string; requesterId: string; bloodGroup: BloodGroup }, donor: { firstName: string | null; bloodGroup: BloodGroup }) {
  const link = `/requests/${request.id}`;
  await persistAndEmit([
    {
      userId: request.requesterId,
      type: "response_new",
      title: "A donor offered to help",
      body: `${donor.firstName ?? "A donor"} (${donor.bloodGroup}) offered to donate for your ${request.bloodGroup} request.`,
      link,
      entityId: request.id,
    },
  ]);
}

export async function notifyAppointmentBooked(donorId: string, appointment: { id: string; startsAt: Date; bankName: string }) {
  const when = `${format(parseISO(istDate(appointment.startsAt)), "EEE d MMM")}, ${istTime(appointment.startsAt)} IST`;
  const message = { title: "Donation booked", body: `${when} at ${appointment.bankName}.`, link: "/appointments" };
  await persistAndEmit([{ userId: donorId, type: "appointment_updated", ...message, entityId: appointment.id }]);
  pushLater([donorId], message);
}

/** Requester hears about admin decisions: approved, rejected (with reason), fulfilled. */
export async function notifyRequestUpdated(
  request: { id: string; requesterId: string; bloodGroup: BloodGroup; status: string },
  reason: string | null,
) {
  const text: Record<string, { title: string; body: string } | undefined> = {
    approved: { title: "Request approved", body: `The blood bank approved your ${request.bloodGroup} request and is arranging units.` },
    rejected: { title: "Request not approved", body: reason ? `Reason: ${reason}` : "The blood bank couldn't approve your request." },
    fulfilled: { title: "Blood ready", body: `Units for your ${request.bloodGroup} request have been issued.` },
  };
  const message = text[request.status];
  if (!message) return;
  const link = `/requests/${request.id}`;
  await persistAndEmit([{ userId: request.requesterId, type: "request_updated", ...message, link, entityId: request.id }]);
  // Push text stays generic: the rejection reason may mention the patient.
  pushLater([request.requesterId], { title: message.title, body: "Open Haema for details.", link });
}

/** Donor hears when staff cancel their appointment. */
export async function notifyAppointmentChanged(donorId: string, appointment: { id: string; startsAt: Date; bankName: string }) {
  const when = `${format(parseISO(istDate(appointment.startsAt)), "EEE d MMM")}, ${istTime(appointment.startsAt)} IST`;
  const message = { title: "Appointment cancelled", body: `The blood bank cancelled your donation on ${when} at ${appointment.bankName}.`, link: "/appointments" };
  await persistAndEmit([{ userId: donorId, type: "appointment_updated", ...message, entityId: appointment.id }]);
  pushLater([donorId], message);
}

// ---------- inbox ----------

export async function listNotifications(
  user: CurrentUser,
  { page, pageSize }: PaginationQuery,
): Promise<{ data: NotificationDTO[]; meta: PaginationMeta }> {
  const where = eq(notifications.userId, user.id);
  const [rows, [total]] = await Promise.all([
    db
      .select()
      .from(notifications)
      .where(where)
      .orderBy(desc(notifications.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ n: count() }).from(notifications).where(where),
  ]);
  return { data: rows.map(toDTO), meta: { page, pageSize, total: total?.n ?? 0 } };
}

export async function unreadCount(user: CurrentUser): Promise<UnreadCountDTO> {
  const [r] = await db
    .select({ n: count() })
    .from(notifications)
    .where(and(eq(notifications.userId, user.id), eq(notifications.read, false)));
  return { unread: r?.n ?? 0 };
}

export async function markRead(user: CurrentUser, id: string): Promise<NotificationDTO> {
  const [row] = await db
    .update(notifications)
    .set({ read: true, updatedAt: new Date() })
    .where(and(eq(notifications.id, id), eq(notifications.userId, user.id)))
    .returning();
  if (!row) throw new AppError(404, "NOTIFICATION_NOT_FOUND", "Notification not found");
  return toDTO(row);
}

export async function markAllRead(user: CurrentUser): Promise<UnreadCountDTO> {
  await db
    .update(notifications)
    .set({ read: true, updatedAt: new Date() })
    .where(and(eq(notifications.userId, user.id), eq(notifications.read, false)));
  return { unread: 0 };
}

// ---------- push tokens (mobile) ----------

export async function registerPushToken(user: CurrentUser, input: PushTokenInput): Promise<void> {
  // A device that signs in as someone else must stop receiving the previous user's pushes.
  await db
    .insert(pushTokens)
    .values({ userId: user.id, token: input.token, platform: input.platform })
    .onConflictDoUpdate({ target: pushTokens.token, set: { userId: user.id, platform: input.platform, updatedAt: new Date() } });
}

export async function removePushToken(user: CurrentUser, token: string): Promise<void> {
  await db.delete(pushTokens).where(and(eq(pushTokens.token, token), eq(pushTokens.userId, user.id)));
}
