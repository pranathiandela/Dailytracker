import type { Habit, Task, TrackerData, WeekData } from "../types/tracker";
import { currentWeekKey, getMonday, parseISO, toISO } from "./dates";
import { newId } from "./ids";

const fail = (): never => {
  throw new Error("Invalid file");
};
const obj = (v: unknown): Record<string, any> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, any>) : fail());
const arr = (v: unknown): any[] => (Array.isArray(v) ? v : fail());
const str = (v: unknown, max = 500): string => (typeof v === "string" ? v.slice(0, max) : fail());

/**
 * Checks every field of an imported file (from this version or the old
 * browser-storage version) and gives tasks fresh ids, which also repairs old
 * files that contain duplicate ids.
 */
export function parseImport(text: string): TrackerData {
  const root = obj(JSON.parse(text));
  const rawWeeks = Object.entries(obj(root.weeks));
  const isMonday = (k: string) => /^\d{4}-\d{2}-\d{2}$/.test(k) && !isNaN(parseISO(k).getTime()) && toISO(getMonday(parseISO(k))) === k;
  if (rawWeeks.some(([k]) => !isMonday(k))) fail();
  const earliest = rawWeeks.map(([k]) => k).sort()[0] ?? currentWeekKey();

  const idMap = new Map<string, string>();
  const habits: Habit[] = arr(root.habits).map((raw) => {
    const h = obj(raw);
    const oldId = str(h.id, 100);
    // Old files may hold two habits with one id: the first keeps the history.
    const id = idMap.has(oldId) ? newId() : oldId;
    idMap.set(oldId, idMap.get(oldId) ?? id);
    const name = str(h.name, 200).trim() || fail();
    return { id, name, startWeek: typeof h.startWeek === "string" && isMonday(h.startWeek) ? h.startWeek : earliest };
  });

  const weeks: Record<string, WeekData> = {};
  for (const [key, raw] of rawWeeks) {
    const w = obj(raw);
    const lists: any[] = w.tasks ? arr(w.tasks) : arr(w.days).map((d) => obj(d).tasks);
    if (lists.length !== 7) fail();
    const tasks: Task[][] = lists.map((list) =>
      arr(list).map((raw) => {
        const t = obj(raw);
        return { id: newId(), title: str(t.title), completed: t.completed === true };
      })
    );
    const habitCompletion: WeekData["habitCompletion"] = {};
    for (const [id, ticks] of Object.entries(obj(w.habitCompletion ?? {}))) {
      if (habits.some((h) => h.id === id)) habitCompletion[id] = Array.from({ length: 7 }, (_, i) => arr(ticks)[i] === true);
    }
    weeks[key] = {
      weekStart: key,
      weeklyFocus: str(w.weeklyFocus ?? ""),
      reward: str(w.reward ?? ""),
      affirmation: str(w.affirmation ?? ""),
      tasks,
      habitCompletion,
    };
  }
  return { habits, weeks };
}
