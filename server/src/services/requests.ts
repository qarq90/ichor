import { and, asc, count, desc, eq, inArray, ne, or, sql } from "drizzle-orm";
import { schema } from "@haema/db";
import {
  CANCELLABLE_REQUEST_STATUSES,
  OPEN_REQUEST_STATUSES,
  checkEligibility,
  eligibilityInputFromProfile,
  canDonateComponentTo,
  compatibleRecipientsForComponent,
  type BloodRequestDTO,
  type BloodRequestDetailDTO,
  type CreateBloodRequestInput,
  type DocumentMimeType,
  type PaginationMeta,
  type PaginationQuery,
  type PublicBloodRequestDTO,
  type RequestResponseDTO,
} from "@haema/shared";
import { db } from "../lib/db";
import { AppError } from "../lib/app-error";
import { approxKm, distanceKm, distanceKmSql, toLatLng } from "../lib/geo";
import { deleteDocument, downloadDocument, uploadDocument } from "../lib/filebase";
import { emitRequestNew, emitRequestUpdated, emitResponseNew } from "../sockets/emit";
import { notifyRequestNew, notifyResponseNew } from "./notifications";
import { announceStock, releaseReservations } from "./inventory-ops";
import type { CurrentUser } from "./users";

const { bloodRequests, requestResponses, donorProfiles, users } = schema;
type RequestRow = typeof bloodRequests.$inferSelect;

const isOpen = (status: RequestRow["status"]) => (OPEN_REQUEST_STATUSES as readonly string[]).includes(status);

// ---------- mapping ----------

export function toOwnerDTO(row: RequestRow, responseCount: number): BloodRequestDTO {
  return {
    id: row.id,
    patientName: row.patientName,
    bloodGroup: row.bloodGroup,
    component: row.component,
    unitsNeeded: row.unitsNeeded,
    urgency: row.urgency,
    status: row.status,
    hospitalName: row.hospitalName,
    city: row.city,
    hasLocation: row.latitude !== null,
    contactPhone: row.contactPhone,
    neededBy: row.neededBy,
    notes: row.notes,
    document:
      row.documentKey && row.documentMime && row.documentSize !== null && row.documentUploadedAt
        ? { mimeType: row.documentMime, sizeBytes: row.documentSize, uploadedAt: row.documentUploadedAt.toISOString() }
        : null,
    responseCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toPublicDTO(
  row: RequestRow,
  distance: number | null,
  myResponse: PublicBloodRequestDTO["myResponse"],
): PublicBloodRequestDTO {
  return {
    id: row.id,
    bloodGroup: row.bloodGroup,
    component: row.component,
    unitsNeeded: row.unitsNeeded,
    urgency: row.urgency,
    status: row.status,
    hospitalName: row.hospitalName,
    city: row.city,
    neededBy: row.neededBy,
    createdAt: row.createdAt.toISOString(),
    distanceKm: approxKm(distance),
    myResponse,
  };
}

// ---------- helpers ----------

async function findRequest(id: string): Promise<RequestRow> {
  const [row] = await db.select().from(bloodRequests).where(eq(bloodRequests.id, id)).limit(1);
  if (!row) throw new AppError(404, "REQUEST_NOT_FOUND", "Request not found");
  return row;
}

async function findOwnRequest(user: CurrentUser, id: string): Promise<RequestRow> {
  const row = await findRequest(id);
  // 404, not 403: don't confirm that someone else's request exists.
  if (row.requesterId !== user.id) throw new AppError(404, "REQUEST_NOT_FOUND", "Request not found");
  return row;
}

async function offeredCount(requestId: string): Promise<number> {
  const [r] = await db
    .select({ n: count() })
    .from(requestResponses)
    .where(and(eq(requestResponses.requestId, requestId), eq(requestResponses.status, "offered")));
  return r?.n ?? 0;
}

async function findProfile(userId: string) {
  const [p] = await db.select().from(donorProfiles).where(eq(donorProfiles.userId, userId)).limit(1);
  return p ?? null;
}

// ---------- requester ----------

export async function createRequest(user: CurrentUser, input: CreateBloodRequestInput): Promise<BloodRequestDTO> {
  const [row] = await db
    .insert(bloodRequests)
    .values({ requesterId: user.id, ...input })
    .returning();
  if (!row) throw new AppError(500, "REQUEST_CREATE_FAILED", "Could not create request");

  emitRequestNew(row, { id: row.id, status: row.status });
  // Saved notifications must not fail the request itself.
  await notifyRequestNew(row).catch((err: unknown) => console.error("notify request_new failed:", err instanceof Error ? err.message : "unknown"));
  return toOwnerDTO(row, 0);
}

export async function listMyRequests(
  user: CurrentUser,
  { page, pageSize }: PaginationQuery,
): Promise<{ data: BloodRequestDTO[]; meta: PaginationMeta }> {
  const where = eq(bloodRequests.requesterId, user.id);
  const offered = db
    .select({ requestId: requestResponses.requestId, n: count().as("n") })
    .from(requestResponses)
    .where(eq(requestResponses.status, "offered"))
    .groupBy(requestResponses.requestId)
    .as("offered");

  const [rows, [total]] = await Promise.all([
    db
      .select({ request: bloodRequests, responses: offered.n })
      .from(bloodRequests)
      .leftJoin(offered, eq(offered.requestId, bloodRequests.id))
      .where(where)
      .orderBy(desc(bloodRequests.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ n: count() }).from(bloodRequests).where(where),
  ]);

  return {
    data: rows.map((r) => toOwnerDTO(r.request, Number(r.responses ?? 0))),
    meta: { page, pageSize, total: total?.n ?? 0 },
  };
}

export async function cancelRequest(user: CurrentUser, id: string): Promise<BloodRequestDTO> {
  const row = await findOwnRequest(user, id);
  if (!(CANCELLABLE_REQUEST_STATUSES as readonly string[]).includes(row.status)) {
    throw new AppError(409, "REQUEST_NOT_CANCELLABLE", `A ${row.status} request can't be cancelled`);
  }
  const { updated, released } = await db.transaction(async (tx) => {
    // Status in the WHERE guards against a concurrent admin approval/fulfilment.
    const [u] = await tx
      .update(bloodRequests)
      .set({ status: "cancelled", updatedAt: new Date() })
      .where(and(eq(bloodRequests.id, id), inArray(bloodRequests.status, [...CANCELLABLE_REQUEST_STATUSES])))
      .returning();
    if (!u) throw new AppError(409, "REQUEST_NOT_CANCELLABLE", "This request changed; refresh and try again");
    // Units a bank set aside for this request go back on the shelf.
    return { updated: u, released: await releaseReservations(tx, id) };
  });

  emitRequestUpdated(updated, { id: updated.id, status: updated.status });
  await announceStock(released);
  return toOwnerDTO(updated, await offeredCount(id));
}

export async function attachDocument(user: CurrentUser, id: string, bytes: Buffer): Promise<BloodRequestDTO> {
  const row = await findOwnRequest(user, id);
  if (!isOpen(row.status)) throw new AppError(409, "REQUEST_CLOSED", "Documents can only be added to open requests");

  const stored = await uploadDocument(bytes); // validates type/size, encrypts, uploads
  const [updated] = await db
    .update(bloodRequests)
    .set({
      documentKey: stored.objectKey,
      documentCid: stored.cid,
      documentMime: stored.mimeType,
      documentSize: stored.sizeBytes,
      documentUploadedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(bloodRequests.id, id))
    .returning();
  if (!updated) throw new AppError(404, "REQUEST_NOT_FOUND", "Request not found");

  // Replacing a document: remove the old blob only after the new one is recorded.
  if (row.documentKey && row.documentKey !== stored.objectKey) {
    await deleteDocument(row.documentKey).catch(() => undefined);
  }
  emitRequestUpdated(updated, { id: updated.id, status: updated.status });
  return toOwnerDTO(updated, await offeredCount(id));
}

/** Owner or admin only. Returns decrypted bytes with the stored MIME type. */
export async function readDocument(user: CurrentUser, id: string): Promise<{ bytes: Buffer; mimeType: DocumentMimeType }> {
  const row = await findRequest(id);
  if (row.requesterId !== user.id && user.role !== "admin") {
    throw new AppError(404, "REQUEST_NOT_FOUND", "Request not found");
  }
  if (!row.documentKey || !row.documentMime) throw new AppError(404, "DOCUMENT_NOT_FOUND", "No document attached");
  return { bytes: await downloadDocument(row.documentKey), mimeType: row.documentMime };
}

// ---------- detail (owner vs donor view) ----------

export async function listOfferedResponses(row: RequestRow): Promise<RequestResponseDTO[]> {
  const rows = await db
    .select({
      id: requestResponses.id,
      status: requestResponses.status,
      createdAt: requestResponses.createdAt,
      firstName: users.firstName,
      bloodGroup: donorProfiles.bloodGroup,
      latitude: donorProfiles.latitude,
      longitude: donorProfiles.longitude,
    })
    .from(requestResponses)
    .innerJoin(users, eq(users.id, requestResponses.donorId))
    .innerJoin(donorProfiles, eq(donorProfiles.userId, requestResponses.donorId))
    .where(and(eq(requestResponses.requestId, row.id), eq(requestResponses.status, "offered")))
    .orderBy(asc(requestResponses.createdAt));

  const requestPoint = toLatLng(row);
  return rows.map((r) => {
    const donorPoint = toLatLng(r);
    return {
      id: r.id,
      requestId: row.id,
      donorFirstName: r.firstName,
      donorBloodGroup: r.bloodGroup,
      distanceKm: requestPoint && donorPoint ? approxKm(distanceKm(requestPoint, donorPoint)) : null,
      status: r.status,
      createdAt: r.createdAt.toISOString(),
    };
  });
}

export async function getRequestDetail(user: CurrentUser, id: string): Promise<BloodRequestDetailDTO> {
  const row = await findRequest(id);

  if (row.requesterId === user.id) {
    const responses = await listOfferedResponses(row);
    return { view: "owner", request: toOwnerDTO(row, responses.length), responses };
  }

  // Donors may only see open requests their blood group can actually help with.
  const profile = await findProfile(user.id);
  if (!profile || !canDonateComponentTo(profile.bloodGroup, row.bloodGroup, row.component)) {
    throw new AppError(404, "REQUEST_NOT_FOUND", "Request not found");
  }
  const [mine] = await db
    .select({ status: requestResponses.status })
    .from(requestResponses)
    .where(and(eq(requestResponses.requestId, id), eq(requestResponses.donorId, user.id)))
    .limit(1);
  if (!isOpen(row.status) && !mine) throw new AppError(404, "REQUEST_NOT_FOUND", "Request not found");

  const donorPoint = toLatLng(profile);
  const requestPoint = toLatLng(row);
  const distance = donorPoint && requestPoint ? distanceKm(donorPoint, requestPoint) : null;
  return { view: "donor", request: toPublicDTO(row, distance, mine?.status ?? null) };
}

// ---------- donor feed + responses ----------

export async function listFeed(
  user: CurrentUser,
  { page, pageSize }: PaginationQuery,
): Promise<{ data: PublicBloodRequestDTO[]; meta: PaginationMeta }> {
  const profile = await findProfile(user.id);
  if (!profile) throw new AppError(409, "PROFILE_REQUIRED", "Complete your donor profile first");

  const redCell = compatibleRecipientsForComponent(profile.bloodGroup, "whole_blood");
  const plasma = compatibleRecipientsForComponent(profile.bloodGroup, "ffp");
  const where = and(
    inArray(bloodRequests.status, [...OPEN_REQUEST_STATUSES]),
    ne(bloodRequests.requesterId, user.id),
    or(
      and(ne(bloodRequests.component, "ffp"), inArray(bloodRequests.bloodGroup, redCell)),
      and(eq(bloodRequests.component, "ffp"), inArray(bloodRequests.bloodGroup, plasma)),
    ),
  );

  const donorPoint = toLatLng(profile);
  const distance = donorPoint
    ? distanceKmSql(bloodRequests.latitude, bloodRequests.longitude, donorPoint)
    : sql<number | null>`null::double precision`;
  const sameCity = sql<number>`case when lower(${bloodRequests.city}) = lower(${profile.city}) then 0 else 1 end`;
  const urgencyRank = sql<number>`case ${bloodRequests.urgency} when 'critical' then 0 when 'urgent' then 1 else 2 end`;

  const [rows, [total]] = await Promise.all([
    db
      .select({ request: bloodRequests, distance, myResponse: requestResponses.status })
      .from(bloodRequests)
      .leftJoin(
        requestResponses,
        and(eq(requestResponses.requestId, bloodRequests.id), eq(requestResponses.donorId, user.id)),
      )
      .where(where)
      // Nearest first; requests without a location fall back to same-city, then urgency.
      .orderBy(sql`${distance} asc nulls last`, sameCity, urgencyRank, desc(bloodRequests.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ n: count() }).from(bloodRequests).where(where),
  ]);

  return {
    data: rows.map((r) => toPublicDTO(r.request, r.distance === null ? null : Number(r.distance), r.myResponse)),
    meta: { page, pageSize, total: total?.n ?? 0 },
  };
}

export async function respondToRequest(user: CurrentUser, id: string): Promise<PublicBloodRequestDTO> {
  const row = await findRequest(id);
  if (row.requesterId === user.id) throw new AppError(409, "OWN_REQUEST", "You can't respond to your own request");
  if (!isOpen(row.status)) throw new AppError(409, "REQUEST_CLOSED", "This request is no longer open");

  const profile = await findProfile(user.id);
  if (!profile) throw new AppError(409, "PROFILE_REQUIRED", "Complete your donor profile first");
  if (!canDonateComponentTo(profile.bloodGroup, row.bloodGroup, row.component)) {
    throw new AppError(404, "REQUEST_NOT_FOUND", "Request not found");
  }
  const eligibility = checkEligibility(
    eligibilityInputFromProfile(profile),
    new Date(),
  );
  if (!eligibility.eligible) {
    throw new AppError(422, "NOT_ELIGIBLE", "You aren't eligible to donate right now", {
      reasons: eligibility.reasons,
      nextEligibleDate: eligibility.nextEligibleDate?.toISOString(),
    });
  }

  const [response] = await db
    .insert(requestResponses)
    .values({ requestId: id, donorId: user.id })
    .onConflictDoUpdate({
      target: [requestResponses.requestId, requestResponses.donorId],
      set: { status: "offered", updatedAt: new Date() },
    })
    .returning();
  if (!response) throw new AppError(500, "RESPONSE_SAVE_FAILED", "Could not save your response");

  const requestPoint = toLatLng(row);
  const donorPoint = toLatLng(profile);
  const distance = requestPoint && donorPoint ? distanceKm(requestPoint, donorPoint) : null;
  emitResponseNew(row.requesterId, {
    id: response.id,
    requestId: id,
    donorFirstName: user.firstName,
    donorBloodGroup: profile.bloodGroup,
    distanceKm: approxKm(distance),
    status: response.status,
    createdAt: response.createdAt.toISOString(),
  });
  // Only a fresh offer notifies the requester, not a repeat click.
  if (response.createdAt.getTime() === response.updatedAt.getTime()) {
    await notifyResponseNew(row, { firstName: user.firstName, bloodGroup: profile.bloodGroup }).catch((err: unknown) =>
      console.error("notify response_new failed:", err instanceof Error ? err.message : "unknown"),
    );
  }
  return toPublicDTO(row, distance, "offered");
}

export async function withdrawResponse(user: CurrentUser, id: string): Promise<PublicBloodRequestDTO> {
  const row = await findRequest(id);
  const [response] = await db
    .update(requestResponses)
    .set({ status: "withdrawn", updatedAt: new Date() })
    .where(and(eq(requestResponses.requestId, id), eq(requestResponses.donorId, user.id)))
    .returning();
  if (!response) throw new AppError(404, "RESPONSE_NOT_FOUND", "You haven't responded to this request");

  const profile = await findProfile(user.id);
  const requestPoint = toLatLng(row);
  const donorPoint = profile ? toLatLng(profile) : null;
  const distance = requestPoint && donorPoint ? distanceKm(requestPoint, donorPoint) : null;
  // Same event as a new offer: clients treat it as "responses changed" and refetch.
  emitResponseNew(row.requesterId, {
    id: response.id,
    requestId: id,
    donorFirstName: user.firstName,
    donorBloodGroup: profile?.bloodGroup ?? row.bloodGroup,
    distanceKm: approxKm(distance),
    status: response.status,
    createdAt: response.createdAt.toISOString(),
  });
  return toPublicDTO(row, distance, "withdrawn");
}
