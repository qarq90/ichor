import { APP_UTC_OFFSET_MINUTES, BOOKING_WINDOW_DAYS, SLOT_MINUTES } from "../constants/appointments";

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;
const OFFSET_MS = APP_UTC_OFFSET_MINUTES * MINUTE_MS;

/** "HH:MM" → minutes after midnight. */
export function parseHm(hm: string): number {
  const m = /^(\d{2}):(\d{2})(?::\d{2})?$/.exec(hm);
  if (!m) throw new Error(`Invalid time "${hm}"`);
  return Number(m[1]) * 60 + Number(m[2]);
}

/** Calendar date ("YYYY-MM-DD") of an instant, in IST. */
export function istDate(at: Date): string {
  return new Date(at.getTime() + OFFSET_MS).toISOString().slice(0, 10);
}

/** Minutes after IST midnight for an instant. */
export function istMinuteOfDay(at: Date): number {
  const shifted = new Date(at.getTime() + OFFSET_MS);
  return shifted.getUTCHours() * 60 + shifted.getUTCMinutes();
}

/** "HH:MM" label of an instant, in IST. */
export function istTime(at: Date): string {
  const m = istMinuteOfDay(at);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/** The UTC instant for an IST date + minute of day. */
export function istInstant(date: string, minuteOfDay: number): Date {
  const [y, mo, d] = date.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, mo - 1, d) + minuteOfDay * MINUTE_MS - OFFSET_MS);
}

/** Slot start times for one IST day; the last slot ends at or before closing. */
export function generateSlots(date: string, opens: string, closes: string, slotMinutes = SLOT_MINUTES): Date[] {
  const slots: Date[] = [];
  for (let m = parseHm(opens); m + slotMinutes <= parseHm(closes); m += slotMinutes) {
    slots.push(istInstant(date, m));
  }
  return slots;
}

/** True if `startsAt` is exactly one of the day's slot starts (no seconds, on the grid, within hours). */
export function isOnSlotGrid(startsAt: Date, opens: string, closes: string, slotMinutes = SLOT_MINUTES): boolean {
  if (startsAt.getUTCSeconds() !== 0 || startsAt.getUTCMilliseconds() !== 0) return false;
  const minute = istMinuteOfDay(startsAt);
  const open = parseHm(opens);
  return minute >= open && minute + slotMinutes <= parseHm(closes) && (minute - open) % slotMinutes === 0;
}

/** IST dates donors may pick, starting today. */
export function bookableDates(now: Date, windowDays = BOOKING_WINDOW_DAYS): string[] {
  const today = istInstant(istDate(now), 0).getTime();
  return Array.from({ length: windowDays }, (_, i) => istDate(new Date(today + i * DAY_MS)));
}
