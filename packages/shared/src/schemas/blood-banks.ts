import { z } from "zod";
import { BLOOD_GROUPS, type BloodGroup } from "../constants/blood-groups";
import { COMPONENTS, type Component } from "../constants/requests";

/** GET /api/v1/blood-banks query. lat/lng are used for sorting only and never stored. */
export const bloodBankSearchSchema = z
  .object({
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional(),
    city: z.string().trim().min(1).max(100).optional(),
    /** Only banks with at least one available unit of this exact group. */
    bloodGroup: z.enum(BLOOD_GROUPS).optional(),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(20),
  })
  .refine((v) => (v.lat === undefined) === (v.lng === undefined), { message: "Send both lat and lng", path: ["lat"] });
export type BloodBankSearch = z.infer<typeof bloodBankSearchSchema>;

/** Available, unexpired units per blood group. Every group is present (0 when none). */
export type StockByGroup = Record<BloodGroup, number>;

export type BloodBankDTO = {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string | null;
  openingHours: string | null;
  latitude: number;
  longitude: number;
  /** From the search point; null when no point was given. Banks are public places, so 0.1 km precision. */
  distanceKm: number | null;
  stock: StockByGroup;
  totalAvailable: number;
};

export type BloodBankDetailDTO = BloodBankDTO & {
  stockByComponent: Record<Component, StockByGroup>;
  /** Earliest expiry among available units, per group (ISO), to show "use soon". */
  nextExpiry: Partial<Record<BloodGroup, string>>;
};

/** Socket payload for inventory:changed (CLAUDE.md §10). */
export type InventoryChangedDTO = { bankId: string; bloodGroup: BloodGroup; available: number };

export const emptyStock = (): StockByGroup =>
  Object.fromEntries(BLOOD_GROUPS.map((g) => [g, 0])) as StockByGroup;

export const emptyStockByComponent = (): Record<Component, StockByGroup> =>
  Object.fromEntries(COMPONENTS.map((c) => [c, emptyStock()])) as Record<Component, StockByGroup>;
