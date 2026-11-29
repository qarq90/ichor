import type { Component } from "./requests";

/** Default shelf life from collection (CLAUDE.md §8). expiresAt = collectedAt + value. */
export const SHELF_LIFE_DAYS: Record<Component, number> = {
  whole_blood: 35,
  packed_rbc: 42,
  platelets: 5,
  ffp: 365,
};

export const UNIT_STATUSES = ["available", "reserved", "issued", "expired", "discarded"] as const;
export type UnitStatus = (typeof UNIT_STATUSES)[number];

/** A group is "low" below this many available units at a bank. */
export const LOW_STOCK_THRESHOLD = 5;

/** Units expiring within this many days count as "expiring soon". */
export const EXPIRING_SOON_DAYS = 3;
