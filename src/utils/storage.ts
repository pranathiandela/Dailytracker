import type { TrackerStorage } from "../types/tracker";
import { buildDefaultStorage } from "../data/defaults";

const STORAGE_KEY = "daily-tracker-data";
const CURRENT_VERSION = 1;

/**
 * Loads tracker data from localStorage. Falls back to fresh defaults if
 * nothing is stored yet, or if what's stored is missing/corrupted, so a
 * bad value in localStorage can never crash the app.
 */
export function loadTrackerData(): TrackerStorage {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildDefaultStorage();

    const parsed = JSON.parse(raw);
    if (!isValidTrackerStorage(parsed)) {
      console.warn("Stored tracker data was invalid; starting fresh.");
      return buildDefaultStorage();
    }
    return parsed as TrackerStorage;
  } catch (err) {
    console.warn("Could not read tracker data from localStorage:", err);
    return buildDefaultStorage();
  }
}

export function saveTrackerData(data: TrackerStorage): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (err) {
    console.error("Could not save tracker data to localStorage:", err);
    return false;
  }
}

export function deleteWeek(data: TrackerStorage, weekKey: string): TrackerStorage {
  const weeks = { ...data.weeks };
  delete weeks[weekKey];
  return { ...data, weeks };
}

export function clearAllTrackerData(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error("Could not clear tracker data:", err);
  }
}

/** Loose but meaningful structural validation of imported/stored JSON. */
export function isValidTrackerStorage(value: unknown): value is TrackerStorage {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  if (!Array.isArray(v.habits)) return false;
  if (!v.weeks || typeof v.weeks !== "object") return false;
  if (typeof v.theme !== "string") return false;
  return true;
}

export const STORAGE_INFO = { STORAGE_KEY, CURRENT_VERSION };
