import { z } from "zod";
import { BLOOD_GROUPS } from "../constants/blood-groups";
import { ALLOWED_DOCUMENT_TYPES } from "../constants/documents";
import {
  COMPONENTS,
  MAX_UNITS_PER_REQUEST,
  REQUEST_STATUSES,
  RESPONSE_STATUSES,
  URGENCIES,
} from "../constants/requests";

/** Body of POST /api/v1/requests; also drives the "raise a request" form. */
export const createBloodRequestSchema = z
  .object({
    patientName: z.string().trim().min(2, "Enter the patient's name").max(100),
    bloodGroup: z.enum(BLOOD_GROUPS, { message: "Select the blood group needed" }),
    component: z.enum(COMPONENTS, { message: "Select what is needed" }),
    unitsNeeded: z
      .number({ message: "Enter the number of units" })
      .int()
      .min(1, "At least 1 unit")
      .max(MAX_UNITS_PER_REQUEST, `At most ${MAX_UNITS_PER_REQUEST} units`),
    urgency: z.enum(URGENCIES, { message: "Select how urgent this is" }),
    hospitalName: z.string().trim().min(2, "Enter the hospital").max(150),
    city: z.string().trim().min(2, "Enter the city").max(100),
    latitude: z.number().min(-90).max(90).nullable(),
    longitude: z.number().min(-180).max(180).nullable(),
    // Shown only to admins; never to donors (CLAUDE.md §13).
    contactPhone: z
      .string()
      .trim()
      .regex(/^\+?[0-9 ()-]{7,20}$/, "Enter a valid phone number"),
    neededBy: z.iso.date({ message: "Use YYYY-MM-DD" }).nullable(),
    notes: z.string().trim().max(1000).nullable(),
  })
  .refine((v) => (v.latitude === null) === (v.longitude === null), {
    message: "Location needs both latitude and longitude",
    path: ["latitude"],
  });
export type CreateBloodRequestInput = z.infer<typeof createBloodRequestSchema>;

const requestCore = {
  id: z.uuid(),
  bloodGroup: z.enum(BLOOD_GROUPS),
  component: z.enum(COMPONENTS),
  unitsNeeded: z.number(),
  urgency: z.enum(URGENCIES),
  status: z.enum(REQUEST_STATUSES),
  hospitalName: z.string(),
  city: z.string(),
  neededBy: z.string().nullable(),
  createdAt: z.string(),
};

export const requestDocumentSchema = z.object({
  mimeType: z.enum(ALLOWED_DOCUMENT_TYPES),
  sizeBytes: z.number(),
  uploadedAt: z.string(),
});
export type RequestDocumentDTO = z.infer<typeof requestDocumentSchema>;

/** Full view: the requester and admins only. */
export const bloodRequestSchema = z.object({
  ...requestCore,
  patientName: z.string(),
  contactPhone: z.string(),
  notes: z.string().nullable(),
  hasLocation: z.boolean(),
  document: requestDocumentSchema.nullable(),
  responseCount: z.number(),
  updatedAt: z.string(),
});
export type BloodRequestDTO = z.infer<typeof bloodRequestSchema>;

/** What donors see: no patient name, contact or exact location. */
export const publicBloodRequestSchema = z.object({
  ...requestCore,
  /** Rounded, from the viewer's saved location; null if either side has no location. */
  distanceKm: z.number().nullable(),
  /** The viewer's own response, if any. */
  myResponse: z.enum(RESPONSE_STATUSES).nullable(),
});
export type PublicBloodRequestDTO = z.infer<typeof publicBloodRequestSchema>;

/** Shown to the requester: first name + approximate distance only (CLAUDE.md §13). */
export const requestResponseSchema = z.object({
  id: z.uuid(),
  requestId: z.uuid(),
  donorFirstName: z.string().nullable(),
  donorBloodGroup: z.enum(BLOOD_GROUPS),
  distanceKm: z.number().nullable(),
  status: z.enum(RESPONSE_STATUSES),
  createdAt: z.string(),
});
export type RequestResponseDTO = z.infer<typeof requestResponseSchema>;

/** GET /requests/:id returns one of these depending on who is asking. */
export type BloodRequestDetailDTO =
  | { view: "owner"; request: BloodRequestDTO; responses: RequestResponseDTO[] }
  | { view: "donor"; request: PublicBloodRequestDTO };

/** Socket payload for request:new / request:updated — safe to send to any donor. */
export type RequestEventDTO = { id: string; status: (typeof REQUEST_STATUSES)[number] };
