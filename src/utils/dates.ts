import { addDays as fnsAddDays, format, parse, startOfWeek } from "date-fns";

export const DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

/** ISO key used for storage & state, e.g. "2026-08-24" (always a Monday) */
export function toISO(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

/** Human display format used across the UI, e.g. "22.12.2025" */
export function toDisplay(date: Date): string {
  return format(date, "dd.MM.yyyy");
}

export function parseISO(iso: string): Date {
  return parse(iso, "yyyy-MM-dd", new Date());
}

/** Monday of the week containing `date`, with time zeroed out */
export function getMonday(date: Date): Date {
  return startOfWeek(date, { weekStartsOn: 1 });
}

export function addDays(date: Date, amount: number): Date {
  return fnsAddDays(date, amount);
}

/** Builds the 7 display dates (Mon..Sun) for a given Monday ISO key */
export function weekDisplayDates(mondayKey: string): string[] {
  const monday = parseISO(mondayKey);
  return DAY_NAMES.map((_, i) => toDisplay(addDays(monday, i)));
}
