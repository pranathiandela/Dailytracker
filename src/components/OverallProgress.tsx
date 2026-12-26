import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";
import { ProgressRing } from "./Shared";
import { useTracker } from "../context/TrackerContext";
import { getDayStats } from "../utils/calculations";
import { DAY_NAMES } from "../utils/dates";
import type { ThemeTokens } from "../types/tracker";

export function OverallProgress({ theme }: { theme: ThemeTokens }) {
  const { currentWeek } = useTracker();
  const stats = getDayStats(currentWeek.tasks.flat());
  const chartData = currentWeek.tasks.map((list, i) => ({ name: DAY_NAMES[i].slice(0, 3), completed: getDayStats(list).completed }));

  return (
    <div className="rounded-lg p-3" style={{ background: theme.surface, border: `1px solid ${theme.border}`, width: "100%" }}>
      <h2 className="text-sm font-semibold mb-2" style={{ color: theme.text }}>
        Overall Progress
      </h2>
      <div className="overall-progress-inner">
        <div className="bar-chart-box">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme.border} vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: theme.subtext }} axisLine={{ stroke: theme.border }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: theme.subtext }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ fontSize: 12 }} />
              <Bar dataKey="completed" name="Tasks done" fill={theme.accent} radius={[4, 4, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="donut-box flex flex-col items-center gap-1">
          <ProgressRing percent={stats.percentage} size={92} stroke={10} color={theme.accent} track={theme.track} fontSize={20} />
          <span className="text-xs" style={{ color: theme.subtext }}>
            {stats.completed} / {stats.total} completed
          </span>
        </div>
      </div>
    </div>
  );
}
