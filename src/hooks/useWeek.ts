import { useMemo } from "react";
import { useTracker } from "../context/TrackerContext";
import { getWeeklyStats } from "../utils/calculations";

export function useWeek() {
  const { currentWeek, currentWeekKey } = useTracker();
  const stats = useMemo(() => getWeeklyStats(currentWeek.days), [currentWeek.days]);
  const chartData = useMemo(
    () => currentWeek.days.map((d) => ({ name: d.dayName.slice(0, 3), completed: d.tasks.filter((t) => t.completed).length })),
    [currentWeek.days]
  );
  return { week: currentWeek, weekKey: currentWeekKey, stats, chartData };
}
