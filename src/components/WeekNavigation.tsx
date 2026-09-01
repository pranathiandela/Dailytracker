import { ChevronLeft, ChevronRight } from "lucide-react";
import { IconBtn } from "./Shared";
import { useTracker } from "../context/TrackerContext";
import type { ThemeTokens } from "../types/tracker";

export function WeekNavigation({ theme }: { theme: ThemeTokens }) {
  const { currentWeek, prevWeek, nextWeek, goToday } = useTracker();

  return (
    <div className="flex items-center gap-2 flex-wrap mb-3 no-print">
      <IconBtn icon={ChevronLeft} theme={theme} title="Previous week" onClick={prevWeek} style={{ width: 30, height: 30 }} />
      <button
        onClick={goToday}
        className="px-3 py-1.5 rounded-md text-xs font-medium"
        style={{ border: `1px solid ${theme.border}`, background: theme.surface, color: theme.text }}
      >
        Today
      </button>
      <IconBtn icon={ChevronRight} theme={theme} title="Next week" onClick={nextWeek} style={{ width: 30, height: 30 }} />
      <span className="text-xs" style={{ color: theme.subtext }}>
        Week of {currentWeek.days[0]?.date} – {currentWeek.days[6]?.date}
      </span>
    </div>
  );
}
