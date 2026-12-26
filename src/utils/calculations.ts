import type { DayStats, Habit, Task, WeekData } from "../types/tracker";
import { weekMonth } from "./dates";

export interface Ratio {
  done: number;
  total: number;
}
export interface Progress {
  tasks: Ratio;
  habits: Ratio;
}

export const percent = (r: Ratio): number => (r.total === 0 ? 0 : Math.round((r.done / r.total) * 100));
export const percentLabel = (r: Ratio): string => (r.total === 0 ? "—" : `${percent(r)}%`);

export function getDayStats(tasks: Task[]): DayStats {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  return { total, completed, left: total - completed, percentage: percent({ done: completed, total }) };
}

export function getHabitPercentage(days: boolean[] | undefined): number {
  return percent({ done: days?.filter(Boolean).length ?? 0, total: 7 });
}

export function isActiveWeek(week: WeekData): boolean {
  return week.tasks.some((d) => d.length > 0) || Object.values(week.habitCompletion).some((d) => d.some(Boolean));
}

/**
 * Tasks: completed / all. Habits: ticks / (7 x habits). A habit counts for a week
 * if it already existed then, or if it has a tick in that week, so adding a new
 * habit does not lower your older weeks. A week with no activity counts as nothing.
 */
export function weekProgress(week: WeekData | undefined, habits: Habit[]): Progress {
  const result: Progress = { tasks: { done: 0, total: 0 }, habits: { done: 0, total: 0 } };
  if (!week || !isActiveWeek(week)) return result;
  for (const day of week.tasks) {
    result.tasks.total += day.length;
    result.tasks.done += day.filter((t) => t.completed).length;
  }
  for (const habit of habits) {
    const ticks = week.habitCompletion[habit.id]?.filter(Boolean).length ?? 0;
    if (habit.startWeek <= week.weekStart || ticks > 0) {
      result.habits.done += ticks;
      result.habits.total += 7;
    }
  }
  return result;
}

export function sumProgress(list: Progress[]): Progress {
  return list.reduce(
    (a, b) => ({
      tasks: { done: a.tasks.done + b.tasks.done, total: a.tasks.total + b.tasks.total },
      habits: { done: a.habits.done + b.habits.done, total: a.habits.total + b.habits.total },
    }),
    { tasks: { done: 0, total: 0 }, habits: { done: 0, total: 0 } }
  );
}

/** Active weeks of a year (and month), ignoring weeks that have not started yet. */
export function weeksIn(weeks: Record<string, WeekData>, thisWeek: string, year: number, month?: number): WeekData[] {
  return Object.values(weeks)
    .filter((w) => {
      const m = weekMonth(w.weekStart);
      return w.weekStart <= thisWeek && m.year === year && (month === undefined || m.month === month) && isActiveWeek(w);
    })
    .sort((a, b) => a.weekStart.localeCompare(b.weekStart));
}
