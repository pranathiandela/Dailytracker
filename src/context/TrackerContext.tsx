import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Habit, ThemeName, TrackerStorage, WeekData } from "../types/tracker";
import { buildDefaultStorage, makeWeek } from "../data/defaults";
import { loadTrackerData, saveTrackerData, clearAllTrackerData } from "../utils/storage";
import { usePersistedState } from "../hooks/useLocalStorage";
import { addDays, getMonday, toISO } from "../utils/dates";

let uidCounter = 1000;
function nextId(prefix: string): string {
  uidCounter += 1;
  return `${prefix}${uidCounter}`;
}

interface TrackerContextValue {
  data: TrackerStorage;
  currentWeekKey: string;
  currentWeek: WeekData;
  habits: Habit[];
  theme: ThemeName;
  autoSave: boolean;

  setTheme: (theme: ThemeName) => void;
  setAutoSave: (value: boolean) => void;

  goToMonday: (date: Date) => void;
  prevWeek: () => void;
  nextWeek: () => void;
  goToday: () => void;

  setWeeklyFocus: (value: string) => void;
  setReward: (value: string) => void;
  setAffirmation: (value: string) => void;
  clearCurrentWeek: () => void;

  toggleTask: (dayId: string, taskId: string) => void;
  addTask: (dayId: string, title: string) => void;
  updateTask: (dayId: string, taskId: string, title: string) => void;
  deleteTask: (dayId: string, taskId: string) => void;

  toggleHabit: (habitId: string, dayIndex: number) => void;
  addHabit: (name: string) => void;
  updateHabit: (habitId: string, name: string) => void;
  deleteHabit: (habitId: string) => void;

  exportData: () => void;
  importData: (file: File) => Promise<void>;
  resetAllData: () => void;

  saveNow: () => void;
}

const TrackerContext = createContext<TrackerContextValue | null>(null);

export function TrackerProvider({ children }: { children: ReactNode }) {
  const [data, setData] = usePersistedState<TrackerStorage>(loadTrackerData, saveTrackerData);
  const [currentWeekKey, setCurrentWeekKey] = useState<string>(() => {
    const keys = Object.keys(data.weeks);
    return keys.length > 0 ? keys.sort().reverse()[0] : toISO(getMonday(new Date()));
  });

  const currentWeek = useMemo<WeekData>(() => {
    return data.weeks[currentWeekKey] ?? makeWeek(currentWeekKey);
  }, [data.weeks, currentWeekKey]);

  const mondayDate = useMemo(() => getMonday(new Date(currentWeekKey)), [currentWeekKey]);

  const updateWeek = useCallback(
    (mutator: (week: WeekData) => WeekData) => {
      setData((prev) => {
        const week = prev.weeks[currentWeekKey] ?? makeWeek(currentWeekKey);
        return { ...prev, weeks: { ...prev.weeks, [currentWeekKey]: mutator(week) } };
      });
    },
    [currentWeekKey, setData]
  );

  /* ---------------- theme & settings ---------------- */
  const setTheme = useCallback((theme: ThemeName) => setData((prev) => ({ ...prev, theme })), [setData]);
  const setAutoSave = useCallback((value: boolean) => setData((prev) => ({ ...prev, autoSave: value })), [setData]);

  /* ---------------- week navigation ---------------- */
  const goToMonday = useCallback((date: Date) => setCurrentWeekKey(toISO(getMonday(date))), []);
  const prevWeek = useCallback(() => goToMonday(addDays(mondayDate, -7)), [goToMonday, mondayDate]);
  const nextWeek = useCallback(() => goToMonday(addDays(mondayDate, 7)), [goToMonday, mondayDate]);
  const goToday = useCallback(() => goToMonday(new Date()), [goToMonday]);

  /* ---------------- weekly controls ---------------- */
  const setWeeklyFocus = useCallback((value: string) => updateWeek((w) => ({ ...w, weeklyFocus: value })), [updateWeek]);
  const setReward = useCallback((value: string) => updateWeek((w) => ({ ...w, reward: value })), [updateWeek]);
  const setAffirmation = useCallback((value: string) => updateWeek((w) => ({ ...w, affirmation: value })), [updateWeek]);

  const clearCurrentWeek = useCallback(() => {
    updateWeek((w) => ({
      ...w,
      days: w.days.map((d) => ({ ...d, tasks: d.tasks.map((t) => ({ ...t, completed: false })) })),
      habitCompletion: Object.fromEntries(
        Object.keys(w.habitCompletion).map((k) => [k, [false, false, false, false, false, false, false]])
      ),
    }));
  }, [updateWeek]);

  /* ---------------- tasks ---------------- */
  const toggleTask = useCallback(
    (dayId: string, taskId: string) =>
      updateWeek((w) => ({
        ...w,
        days: w.days.map((d) =>
          d.id !== dayId ? d : { ...d, tasks: d.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)) }
        ),
      })),
    [updateWeek]
  );

  const addTask = useCallback(
    (dayId: string, title: string) =>
      updateWeek((w) => ({
        ...w,
        days: w.days.map((d) => (d.id !== dayId ? d : { ...d, tasks: [...d.tasks, { id: nextId("t"), title, completed: false }] })),
      })),
    [updateWeek]
  );

  const updateTask = useCallback(
    (dayId: string, taskId: string, title: string) =>
      updateWeek((w) => ({
        ...w,
        days: w.days.map((d) =>
          d.id !== dayId ? d : { ...d, tasks: d.tasks.map((t) => (t.id === taskId ? { ...t, title } : t)) }
        ),
      })),
    [updateWeek]
  );

  const deleteTask = useCallback(
    (dayId: string, taskId: string) =>
      updateWeek((w) => ({
        ...w,
        days: w.days.map((d) => (d.id !== dayId ? d : { ...d, tasks: d.tasks.filter((t) => t.id !== taskId) })),
      })),
    [updateWeek]
  );

  /* ---------------- habits ---------------- */
  const toggleHabit = useCallback(
    (habitId: string, dayIndex: number) =>
      updateWeek((w) => {
        const current = w.habitCompletion[habitId] ?? [false, false, false, false, false, false, false];
        const updated = current.map((v, i) => (i === dayIndex ? !v : v));
        return { ...w, habitCompletion: { ...w.habitCompletion, [habitId]: updated } };
      }),
    [updateWeek]
  );

  const addHabit = useCallback(
    (name: string) => setData((prev) => ({ ...prev, habits: [...prev.habits, { id: nextId("h"), name }] })),
    [setData]
  );

  const updateHabit = useCallback(
    (habitId: string, name: string) =>
      setData((prev) => ({ ...prev, habits: prev.habits.map((h) => (h.id === habitId ? { ...h, name } : h)) })),
    [setData]
  );

  const deleteHabit = useCallback(
    (habitId: string) =>
      setData((prev) => {
        const weeks: TrackerStorage["weeks"] = {};
        for (const [key, week] of Object.entries(prev.weeks)) {
          const habitCompletion = { ...week.habitCompletion };
          delete habitCompletion[habitId];
          weeks[key] = { ...week, habitCompletion };
        }
        return { ...prev, habits: prev.habits.filter((h) => h.id !== habitId), weeks };
      }),
    [setData]
  );

  /* ---------------- settings: export / import / reset ---------------- */
  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "daily-tracker-data.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [data]);

  const importData = useCallback(
    (file: File) =>
      new Promise<void>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result));
            if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.habits) || typeof parsed.weeks !== "object") {
              throw new Error("Invalid file shape");
            }
            setData(parsed as TrackerStorage);
            resolve();
          } catch (err) {
            reject(err);
          }
        };
        reader.onerror = () => reject(reader.error);
        reader.readAsText(file);
      }),
    [setData]
  );

  const resetAllData = useCallback(() => {
    clearAllTrackerData();
    const fresh = buildDefaultStorage();
    setData(fresh);
    setCurrentWeekKey(Object.keys(fresh.weeks)[0]);
  }, [setData]);

  const saveNow = useCallback(() => {
    saveTrackerData(data);
  }, [data]);

  const value: TrackerContextValue = {
    data,
    currentWeekKey,
    currentWeek,
    habits: data.habits,
    theme: data.theme,
    autoSave: data.autoSave,
    setTheme,
    setAutoSave,
    goToMonday,
    prevWeek,
    nextWeek,
    goToday,
    setWeeklyFocus,
    setReward,
    setAffirmation,
    clearCurrentWeek,
    toggleTask,
    addTask,
    updateTask,
    deleteTask,
    toggleHabit,
    addHabit,
    updateHabit,
    deleteHabit,
    exportData,
    importData,
    resetAllData,
    saveNow,
  };

  return <TrackerContext.Provider value={value}>{children}</TrackerContext.Provider>;
}

export function useTracker(): TrackerContextValue {
  const ctx = useContext(TrackerContext);
  if (!ctx) throw new Error("useTracker must be used within a TrackerProvider");
  return ctx;
}
