import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Profile, ThemeName, TrackerData, WeekData } from "../types/tracker";
import { buildSampleData, makeWeek } from "../data/defaults";
import * as db from "../lib/db";
import { currentWeekKey as thisWeek, getMonday, shiftWeek, toISO } from "../utils/dates";
import { parseImport } from "../utils/importData";
import { newId } from "../utils/ids";

export type SaveStatus = "saved" | "unsaved" | "saving" | "error";

function useTrackerState(userId: string, email: string) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [data, setData] = useState<TrackerData>({ habits: [], weeks: {} });
  const [loadError, setLoadError] = useState("");
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [revision, setRevision] = useState(0);
  const [weekKey, setWeekKey] = useState(thisWeek);

  // Refs hold the latest values so saving never works from stale data.
  const dataRef = useRef(data);
  const dirty = useRef({ weeks: new Set<string>(), habits: false, deleted: new Set<string>() });
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const isDirty = () => dirty.current.weeks.size > 0 || dirty.current.habits || dirty.current.deleted.size > 0;
  const replaceState = (next: TrackerData) => {
    dataRef.current = next;
    setData(next);
  };

  const load = useCallback(async () => {
    setLoadError("");
    try {
      let p = await db.loadProfile(userId);
      if (!p.seeded) {
        await db.replaceAll(buildSampleData(thisWeek()), true);
        p = await db.loadProfile(userId);
      }
      replaceState(await db.loadData(userId));
      setProfile(p);
    } catch (e) {
      setLoadError((e as Error).message);
    }
  }, [userId]);
  useEffect(() => void load(), [load]);

  /** Writes all pending changes. Calls are queued so two saves never overlap. */
  const flush = useCallback((): Promise<boolean> => {
    const run = queue.current.then(async () => {
      if (!isDirty()) return true;
      const pending = dirty.current;
      dirty.current = { weeks: new Set(), habits: false, deleted: new Set() };
      setStatus("saving");
      try {
        await db.saveChanges(userId, dataRef.current, [...pending.weeks], pending.habits, [...pending.deleted]);
        setStatus(isDirty() ? "unsaved" : "saved");
        return true;
      } catch (e) {
        console.error("Save failed:", e);
        pending.weeks.forEach((k) => dirty.current.weeks.add(k));
        pending.deleted.forEach((k) => dirty.current.deleted.add(k));
        dirty.current.habits ||= pending.habits;
        setStatus("error");
        return false;
      }
    });
    queue.current = run;
    return run;
  }, [userId]);

  const autoSave = profile?.autoSave ?? true;

  useEffect(() => {
    if (!autoSave || !isDirty()) return;
    const t = window.setTimeout(flush, 600);
    return () => window.clearTimeout(t);
  }, [revision, autoSave, flush]);

  useEffect(() => {
    if (!autoSave || status !== "error") return;
    const t = window.setTimeout(flush, 5000); // retry, e.g. after going offline
    return () => window.clearTimeout(t);
  }, [status, autoSave, flush]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (isDirty()) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    const hide = () => {
      if (document.visibilityState === "hidden" && autoSave) void flush();
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [autoSave, flush]);

  const changed = () => {
    setStatus("unsaved");
    setRevision((r) => r + 1);
  };

  const updateWeek = (mutate: (w: WeekData) => WeekData) => {
    const prev = dataRef.current;
    const week = prev.weeks[weekKey] ?? makeWeek(weekKey);
    replaceState({ ...prev, weeks: { ...prev.weeks, [weekKey]: mutate(week) } });
    dirty.current.weeks.add(weekKey);
    changed();
  };
  const updateDay = (day: number, mutate: (tasks: WeekData["tasks"][number]) => WeekData["tasks"][number]) =>
    updateWeek((w) => ({ ...w, tasks: w.tasks.map((list, i) => (i === day ? mutate(list) : list)) }));

  const updateHabits = (habits: TrackerData["habits"]) => {
    replaceState({ ...dataRef.current, habits });
    dirty.current.habits = true;
    changed();
  };

  const updateProfile = async (patch: Partial<Profile>) => {
    setProfile((p) => (p ? { ...p, ...patch } : p));
    await db.saveProfile(userId, patch);
  };

  /** Atomically swaps everything stored for this user (reset, start empty, import). */
  const replaceEverything = async (next: TrackerData) => {
    await queue.current;
    await db.replaceAll(next);
    dirty.current = { weeks: new Set(), habits: false, deleted: new Set() };
    replaceState(await db.loadData(userId));
    setStatus("saved");
    setWeekKey(thisWeek());
  };

  return {
    email,
    profile,
    loadError,
    reload: load,
    habits: data.habits,
    weeks: data.weeks,
    weekKey,
    currentWeek: data.weeks[weekKey] ?? makeWeek(weekKey),
    status,
    hasUnsaved: isDirty,
    saveNow: flush,
    updateProfile,

    goToDate: (date: Date) => setWeekKey(toISO(getMonday(date))),
    goToWeek: setWeekKey,
    prevWeek: () => setWeekKey((k) => shiftWeek(k, -1)),
    nextWeek: () => setWeekKey((k) => shiftWeek(k, 1)),
    goToday: () => setWeekKey(thisWeek()),

    setWeekField: (field: "weeklyFocus" | "reward" | "affirmation", value: string) => updateWeek((w) => ({ ...w, [field]: value })),
    clearCurrentWeek: () =>
      updateWeek((w) => ({
        ...w,
        tasks: w.tasks.map((list) => list.map((t) => ({ ...t, completed: false }))),
        habitCompletion: {},
      })),

    addTask: (day: number, title: string) => updateDay(day, (l) => [...l, { id: newId(), title: title.slice(0, 500), completed: false }]),
    toggleTask: (day: number, id: string) => updateDay(day, (l) => l.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))),
    updateTask: (day: number, id: string, title: string) =>
      updateDay(day, (l) => l.map((t) => (t.id === id ? { ...t, title: title.slice(0, 500) } : t))),
    deleteTask: (day: number, id: string) => updateDay(day, (l) => l.filter((t) => t.id !== id)),

    toggleHabit: (id: string, day: number) =>
      updateWeek((w) => {
        const ticks = w.habitCompletion[id] ?? Array(7).fill(false);
        return { ...w, habitCompletion: { ...w.habitCompletion, [id]: ticks.map((v, i) => (i === day ? !v : v)) } };
      }),
    addHabit: (name: string) =>
      updateHabits([...dataRef.current.habits, { id: newId(), name: name.slice(0, 200), startWeek: thisWeek() }]),
    updateHabit: (id: string, name: string) =>
      updateHabits(dataRef.current.habits.map((h) => (h.id === id ? { ...h, name: name.slice(0, 200) } : h))),
    deleteHabit: (id: string) => {
      const weeks = { ...dataRef.current.weeks };
      for (const [key, week] of Object.entries(weeks)) {
        if (!(id in week.habitCompletion)) continue;
        const habitCompletion = { ...week.habitCompletion };
        delete habitCompletion[id];
        weeks[key] = { ...week, habitCompletion };
        dirty.current.weeks.add(key);
      }
      dirty.current.deleted.add(id);
      replaceState({ habits: dataRef.current.habits.filter((h) => h.id !== id), weeks });
      changed();
    },

    exportData: () => {
      const url = URL.createObjectURL(new Blob([JSON.stringify(dataRef.current, null, 2)], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = "daily-tracker-data.json";
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    readImport: async (file: File) => parseImport(await file.text()),
    replaceEverything,
    resetToSample: () => replaceEverything(buildSampleData(thisWeek())),
    startEmpty: () => replaceEverything({ habits: [], weeks: {} }),
    setTheme: (theme: ThemeName) => void updateProfile({ theme }).catch(console.error),
  };
}

type Tracker = ReturnType<typeof useTrackerState>;
const TrackerContext = createContext<Tracker | null>(null);

export function TrackerProvider({ userId, email, children }: { userId: string; email: string; children: ReactNode }) {
  const value = useTrackerState(userId, email);
  return <TrackerContext.Provider value={value}>{children}</TrackerContext.Provider>;
}

export function useTracker(): Tracker {
  const ctx = useContext(TrackerContext);
  if (!ctx) throw new Error("useTracker must be used within a TrackerProvider");
  return ctx;
}
