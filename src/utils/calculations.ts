import type { Day, DayStats, Task, WeekStats } from "../types/tracker";

export function getCompletedTasks(tasks: Task[]): number {
  return tasks.filter((task) => task.completed).length;
}

export function getTaskPercentage(tasks: Task[]): number {
  if (tasks.length === 0) return 0;
  const completed = getCompletedTasks(tasks);
  return Math.round((completed / tasks.length) * 100);
}

export function getDayStats(tasks: Task[]): DayStats {
  const total = tasks.length;
  const completed = getCompletedTasks(tasks);
  return {
    total,
    completed,
    left: total - completed,
    percentage: getTaskPercentage(tasks),
  };
}

/**
 * Weekly percentage = all completed tasks / all tasks across the 7 days.
 * This is intentionally NOT an average of the 7 daily percentages.
 */
export function getWeeklyStats(days: Day[]): WeekStats {
  const tasks = days.flatMap((day) => day.tasks);
  const completed = tasks.filter((task) => task.completed).length;
  const total = tasks.length;
  return {
    total,
    completed,
    remaining: total - completed,
    percentage: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

export function getHabitPercentage(days: boolean[] | undefined): number {
  if (!days || days.length === 0) return 0;
  const done = days.filter(Boolean).length;
  return Math.round((done / 7) * 100);
}
