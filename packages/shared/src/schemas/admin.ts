import { z } from "zod";
import { BLOOD_GROUPS, type BloodGroup } from "../constants/blood-groups";
import { COMPONENTS, REQUEST_STATUSES, URGENCIES, type Component } from "../constants/requests";
import { UNIT_STATUSES, type UnitStatus } from "../constants/inventory";
import { ADMIN_APPOINTMENT_STATUSES, DONATION_VOLUMES_ML } from "../constants/admin";
import { APPOINTMENT_STATUSES, type AppointmentStatus } from "../constants/appointments";
import type { StockByGroup } from "./blood-banks";
import type { BloodRequestDTO, RequestResponseDTO } from "./requests";

const page = { page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(100).default(25) };
const optionalUuid = z.uuid().optional();

// ---------- inventory ----------

export const inventoryQuerySchema = z.object({
  bankId: optionalUuid,
  bloodGroup: z.enum(BLOOD_GROUPS).optional(),
  component: z.enum(COMPONENTS).optional(),
  status: z.enum(UNIT_STATUSES).optional(),
  /** Only available units expiring within N days. */
  expiringWithinDays: z.coerce.number().int().min(0).max(365).optional(),
  ...page,
});
export type InventoryQuery = z.infer<typeof inventoryQuerySchema>;

export const addInventorySchema = z.object({
  bankId: z.uuid({ message: "Choose a blood bank" }),
  bloodGroup: z.enum(BLOOD_GROUPS, { message: "Choose a blood group" }),
  component: z.enum(COMPONENTS, { message: "Choose a component" }),
  collectedAt: z.iso.datetime({ offset: true, message: "Enter when it was collected" }),
  quantity: z.number({ message: "Enter how many units" }).int().min(1).max(50),
});
export type AddInventoryInput = z.infer<typeof addInventorySchema>;

/** Issue N units FEFO (first-expiring first-out) without a request, e.g. a walk-in transfusion. */
export const issueInventorySchema = z.object({
  bankId: z.uuid({ message: "Choose a blood bank" }),
  bloodGroup: z.enum(BLOOD_GROUPS, { message: "Choose a blood group" }),
  component: z.enum(COMPONENTS, { message: "Choose a component" }),
  quantity: z.number({ message: "Enter how many units" }).int().min(1).max(50),
});
export type IssueInventoryInput = z.infer<typeof issueInventorySchema>;

export const discardInventorySchema = z.object({
  unitIds: z.array(z.uuid()).min(1, "Select at least one unit").max(100),
  reason: z.string().trim().min(3, "Say why the units are discarded").max(200),
});
export type DiscardInventoryInput = z.infer<typeof discardInventorySchema>;

export type InventoryUnitDTO = {
  id: string;
  bankId: string;
  bankName: string;
  bloodGroup: BloodGroup;
  component: Component;
  status: UnitStatus;
  collectedAt: string;
  expiresAt: string;
  reservedForRequestId: string | null;
  donationId: string | null;
};

// ---------- requests ----------

export const adminRequestQuerySchema = z.object({
  status: z.enum(REQUEST_STATUSES).optional(),
  urgency: z.enum(URGENCIES).optional(),
  ...page,
});
export type AdminRequestQuery = z.infer<typeof adminRequestQuerySchema>;

export const reviewRequestSchema = z
  .object({
    decision: z.enum(["approve", "reject"]),
    reason: z.string().trim().max(500).nullable(),
  })
  .refine((v) => v.decision === "approve" || (v.reason !== null && v.reason.length >= 3), {
    message: "Give the requester a reason",
    path: ["reason"],
  });
export type ReviewRequestInput = z.infer<typeof reviewRequestSchema>;

export const reserveUnitsSchema = z.object({
  bankId: z.uuid({ message: "Choose a blood bank" }),
  quantity: z.number({ message: "Enter how many units" }).int().min(1).max(50),
});
export type ReserveUnitsInput = z.infer<typeof reserveUnitsSchema>;

export type ReservedUnitDTO = Pick<InventoryUnitDTO, "id" | "bankId" | "bankName" | "bloodGroup" | "component" | "expiresAt" | "status">;

export type AdminRequestDTO = BloodRequestDTO & {
  requester: { id: string; firstName: string | null; email: string | null };
  reviewedAt: string | null;
  rejectionReason: string | null;
  reservedUnits: ReservedUnitDTO[];
};

export type AdminRequestDetailDTO = AdminRequestDTO & {
  responses: (RequestResponseDTO & { donorUserId: string; donorEmail: string | null })[];
  /** Available units per bank that could fill this request (component + compatible groups). */
  matchingStock: { bankId: string; bankName: string; available: number }[];
};

// ---------- donations ----------

export const recordDonationSchema = z
  .object({
    donorId: z.uuid({ message: "Choose the donor" }),
    bankId: z.uuid({ message: "Choose a blood bank" }),
    appointmentId: z.uuid().nullable(),
    donatedAt: z.iso.datetime({ offset: true, message: "Enter when they donated" }),
    volumeMl: z.union([z.literal(DONATION_VOLUMES_ML[0]), z.literal(DONATION_VOLUMES_ML[1])], { message: "Choose 350 or 450 ml" }),
    /** Whole blood, or the components it was separated into. */
    components: z.array(z.enum(COMPONENTS)).min(1, "Choose what was collected").max(3),
  })
  .refine((v) => new Set(v.components).size === v.components.length, { message: "Each component once", path: ["components"] })
  .refine((v) => !v.components.includes("whole_blood") || v.components.length === 1, {
    message: "Whole blood can't be combined with separated components",
    path: ["components"],
  });
export type RecordDonationInput = z.infer<typeof recordDonationSchema>;

export type RecordedDonationDTO = {
  id: string;
  donorId: string;
  bankId: string;
  donatedAt: string;
  volumeMl: number;
  unitIds: string[];
};

// ---------- appointments ----------

export const adminAppointmentQuerySchema = z.object({
  /** IST date; defaults to today on the server. */
  date: z.iso.date().optional(),
  bankId: optionalUuid,
  status: z.enum(APPOINTMENT_STATUSES).optional(),
  ...page,
});
export type AdminAppointmentQuery = z.infer<typeof adminAppointmentQuerySchema>;

export const setAppointmentStatusSchema = z.object({ status: z.enum(ADMIN_APPOINTMENT_STATUSES) });
export type SetAppointmentStatusInput = z.infer<typeof setAppointmentStatusSchema>;

export type AdminAppointmentDTO = {
  id: string;
  startsAt: string;
  status: AppointmentStatus;
  bankId: string;
  bankName: string;
  donor: { id: string; firstName: string | null; email: string | null; bloodGroup: BloodGroup | null };
};

// ---------- donors ----------

export const donorDirectoryQuerySchema = z.object({
  bloodGroup: z.enum(BLOOD_GROUPS).optional(),
  city: z.string().trim().min(1).max(100).optional(),
  eligible: z.enum(["true", "false"]).optional(),
  available: z.enum(["true", "false"]).optional(),
  /** Matches first name or email. */
  q: z.string().trim().min(1).max(100).optional(),
  /** One donor by user id (links pass ids, never names, in the URL). */
  userId: optionalUuid,
  ...page,
});
export type DonorDirectoryQuery = z.infer<typeof donorDirectoryQuerySchema>;

export type DonorDirectoryEntryDTO = {
  userId: string;
  firstName: string | null;
  email: string | null;
  bloodGroup: BloodGroup;
  city: string;
  isAvailable: boolean;
  lastDonationDate: string | null;
  eligible: boolean;
  reasons: string[];
  nextEligibleDate: string | null;
};

// ---------- dashboard ----------

export const dashboardQuerySchema = z.object({ bankId: optionalUuid });

export type DashboardDTO = {
  bankId: string | null;
  stock: StockByGroup;
  totalAvailable: number;
  lowStockGroups: BloodGroup[];
  expiringSoon: { total: number; byGroup: StockByGroup };
  openRequests: { pending: number; approved: number; critical: number; urgent: number };
  todaysAppointments: AdminAppointmentDTO[];
};
