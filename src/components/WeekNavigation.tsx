import { ChevronLeft, ChevronRight } from "lucide-react";
import { IconBtn } from "./Shared";
import { useTracker } from "../context/TrackerContext";
import { percentLabel, weekProgress } from "../utils/calculations";
import { shiftWeek, weekRange } from "../utils/dates";
import type { ThemeTokens } from "../types/tracker";

export function WeekNavigation({ theme }: { theme: ThemeTokens }) {
  const { weekKey, weeks, habits, currentWeek, prevWeek, nextWeek, goToday } = useTracker();
  const now = weekProgress(currentWeek, habits);
  const before = weekProgress(weeks[shiftWeek(weekKey, -1)], habits);

  return (
    <div className="flex items-center gap-2 flex-wrap mb-3">
      <span className="no-print flex gap-2">
        <IconBtn icon={ChevronLeft} theme={theme} title="Previous week" onClick={prevWeek} style={{ width: 30, height: 30 }} />
        <button
          onClick={goToday}
          className="px-3 py-1.5 rounded-md text-xs font-medium"
          style={{ border: `1px solid ${theme.border}`, background: theme.surface, color: theme.text }}
        >
          Today
        </button>
        <IconBtn icon={ChevronRight} theme={theme} title="Next week" onClick={nextWeek} style={{ width: 30, height: 30 }} />
      </span>
      <span className="text-xs" style={{ color: theme.subtext }}>
        Week of {weekRange(weekKey)}
      </span>
      <span className="week-badge" data-testid="week-badge" style={{ background: theme.highlight }}>
        Tasks <b>{percentLabel(now.tasks)}</b> · Habits <b>{percentLabel(now.habits)}</b>
      </span>
      <span className="text-xs" style={{ color: theme.subtext }}>
        Week before: tasks {percentLabel(before.tasks)}, habits {percentLabel(before.habits)}
      </span>
    </div>
  );
}
