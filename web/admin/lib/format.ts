import { format, parseISO } from "date-fns";
import { istDate, istTime } from "@haema/shared";

/** Calendar date ("YYYY-MM-DD") for display, e.g. "Tue 1 Dec". */
export const formatDay = (date: string) => format(parseISO(date), "EEE d MMM");

/** An instant shown as its IST date and time, whatever the viewer's timezone. */
export const formatIstDateTime = (iso: string) => {
  const at = new Date(iso);
  return `${formatDay(istDate(at))}, ${istTime(at)} IST`;
};
