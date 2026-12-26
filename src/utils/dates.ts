import { addDays as fnsAddDays, format, parse, startOfWeek } from "date-fns";

export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
export const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const toISO = (date: Date): string => format(date, "yyyy-MM-dd");
export const toDisplay = (date: Date): string => format(date, "dd.MM.yyyy");
/** Parses as LOCAL time. Never use new Date("yyyy-mm-dd"): that is UTC and shifts the day. */
export const parseISO = (iso: string): Date => parse(iso, "yyyy-MM-dd", new Date());
export const getMonday = (date: Date): Date => startOfWeek(date, { weekStartsOn: 1 });
export const addDays = (date: Date, amount: number): Date => fnsAddDays(date, amount);
export const shiftWeek = (key: string, weeks: number): string => toISO(addDays(parseISO(key), weeks * 7));
export const currentWeekKey = (): string => toISO(getMonday(new Date()));

/** A week belongs to the month (and year) in which its Thursday falls. */
export function weekMonth(key: string): { year: number; month: number } {
  const thursday = addDays(parseISO(key), 3);
  return { year: thursday.getFullYear(), month: thursday.getMonth() };
}

export function weekRange(key: string): string {
  return `${toDisplay(parseISO(key))} – ${toDisplay(addDays(parseISO(key), 6))}`;
}
