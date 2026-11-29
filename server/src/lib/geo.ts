import { sql, type SQL, type AnyColumn } from "drizzle-orm";

export type LatLng = { latitude: number; longitude: number };

/**
 * Haversine distance in km between a row's lat/lng columns and a fixed point (CLAUDE.md §12).
 * NULL when the row has no location. Values are bound as parameters, never concatenated.
 */
export function distanceKmSql(lat: AnyColumn, lng: AnyColumn, from: LatLng): SQL<number | null> {
  return sql<number | null>`case when ${lat} is null or ${lng} is null then null else
    2 * 6371 * asin(sqrt(
      power(sin(radians(${lat} - ${from.latitude}) / 2), 2) +
      cos(radians(${from.latitude})) * cos(radians(${lat})) *
      power(sin(radians(${lng} - ${from.longitude}) / 2), 2)
    )) end`;
}

/** Same formula in JS, for distances between two rows already loaded. */
export function distanceKm(a: LatLng, b: LatLng): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const h =
    Math.sin(rad(b.latitude - a.latitude) / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(rad(b.longitude - a.longitude) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Whole km, at least 1: precise enough to rank, too coarse to locate anyone (CLAUDE.md §13). */
export function approxKm(km: number | null | undefined): number | null {
  if (km === null || km === undefined || Number.isNaN(km)) return null;
  return Math.max(1, Math.round(km));
}

export function toLatLng(row: { latitude: number | null; longitude: number | null }): LatLng | null {
  return row.latitude !== null && row.longitude !== null ? { latitude: row.latitude, longitude: row.longitude } : null;
}
