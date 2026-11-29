import { addDays } from "date-fns";
import { LOW_STOCK_THRESHOLD, SHELF_LIFE_DAYS } from "../constants/inventory";
import type { Component } from "../constants/requests";

export function defaultExpiry(component: Component, collectedAt: Date): Date {
  return addDays(collectedAt, SHELF_LIFE_DAYS[component]);
}

export function isExpired(expiresAt: Date, now: Date): boolean {
  return expiresAt.getTime() <= now.getTime();
}

export type StockLevel = "out" | "low" | "ok";

export function stockLevel(available: number): StockLevel {
  if (available <= 0) return "out";
  return available < LOW_STOCK_THRESHOLD ? "low" : "ok";
}
