import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { IconBtn } from "./Shared";
import { useTracker } from "../context/TrackerContext";
import { percent, percentLabel, sumProgress, weekProgress, weeksIn, type Progress } from "../utils/calculations";
import { MONTH_NAMES, currentWeekKey, weekMonth, weekRange } from "../utils/dates";
import type { ThemeTokens } from "../types/tracker";

function Tile({ title, p, theme }: { title: string; p: Progress; theme: ThemeTokens }) {
  return (
    <div className="field-card rounded-lg p-3" data-testid={title.split(":")[0]} style={{ background: theme.surface, border: `1px solid ${theme.border}` }}>
      <h2 className="text-xs font-semibold mb-2" style={{ color: theme.subtext }}>{title}</h2>
      {([["Tasks", p.tasks, theme.accent], ["Habits", p.habits, theme.habit]] as const).map(([label, r, color]) => (
        <div key={label} className="mb-2">
          <div className="flex items-baseline justify-between text-xs">
            <span>{label}</span>
            <span style={{ color: theme.subtext }}>
              {r.done}/{r.total} <b className="text-base" style={{ color: theme.text }}>{percentLabel(r)}</b>
            </span>
          </div>
          <div className="rounded-full overflow-hidden" style={{ background: theme.track, height: 6 }}>
            <div style={{ width: `${percent(r)}%`, background: color, height: "100%" }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Dashboard({ theme, openWeek }: { theme: ThemeTokens; openWeek: () => void }) {
  const { weeks, habits, goToWeek } = useTracker();
  const thisWeek = currentWeekKey();
  const [year, setYear] = useState(() => weekMonth(thisWeek).year);
  const [month, setMonth] = useState(() => weekMonth(thisWeek).month);
  const total = (m?: number) => sumProgress(weeksIn(weeks, thisWeek, year, m).map((w) => weekProgress(w, habits)));

  const chart = MONTH_NAMES.map((name, m) => {
    const p = total(m);
    return { name, Tasks: p.tasks.total ? percent(p.tasks) : null, Habits: p.habits.total ? percent(p.habits) : null };
  });
  const monthWeeks = weeksIn(weeks, thisWeek, year, month);
  const card = { background: theme.surface, border: `1px solid ${theme.border}` };

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <IconBtn icon={ChevronLeft} theme={theme} title="Previous year" onClick={() => setYear(year - 1)} />
        <b>{year}</b>
        <IconBtn icon={ChevronRight} theme={theme} title="Next year" onClick={() => setYear(year + 1)} />
      </div>

      <div className="flex flex-wrap gap-3 mb-3">
        <Tile title="This week" p={weekProgress(weeks[thisWeek], habits)} theme={theme} />
        <Tile title={`Month: ${MONTH_NAMES[month]} ${year}`} p={total(month)} theme={theme} />
        <Tile title={`Year: ${year}`} p={total()} theme={theme} />
      </div>

      <div className="rounded-lg p-3 mb-3" style={card}>
        <h2 className="text-sm font-semibold mb-2">Month by month (click a month)</h2>
        <div style={{ height: 240 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chart}
              barGap={2}
              margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
              onClick={(s: any) => s?.activeTooltipIndex !== undefined && setMonth(Number(s.activeTooltipIndex))}
            >
              <CartesianGrid stroke={theme.border} vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: theme.subtext }} tickLine={false} interval={0} />
              <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: theme.subtext }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v) => `${v}%`} contentStyle={{ fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Tasks" fill={theme.accent} radius={[4, 4, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="Habits" fill={theme.habit} radius={[4, 4, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap gap-1 mt-2">
          {MONTH_NAMES.map((name, m) => (
            <button
              key={name}
              onClick={() => setMonth(m)}
              aria-pressed={m === month}
              className="px-2 py-1 rounded-md text-xs"
              style={{ border: `1px solid ${m === month ? theme.accent : theme.border}`, background: m === month ? theme.highlight : "transparent" }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg p-3 overflow-x-auto" style={card}>
        <h2 className="text-sm font-semibold mb-2">Weeks in {MONTH_NAMES[month]} {year}</h2>
        {monthWeeks.length === 0 ? (
          <p className="text-xs italic" style={{ color: theme.subtext }}>No activity in this month.</p>
        ) : (
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left" style={{ color: theme.subtext }}>
                <th className="py-1">Week</th><th>Tasks</th><th>Habits</th><th />
              </tr>
            </thead>
            <tbody>
              {monthWeeks.map((w) => {
                const p = weekProgress(w, habits);
                return (
                  <tr key={w.weekStart} style={{ borderTop: `1px solid ${theme.border}` }}>
                    <td className="py-2">{weekRange(w.weekStart)}{w.weekStart === thisWeek && " (in progress)"}</td>
                    <td><b>{percentLabel(p.tasks)}</b></td>
                    <td><b>{percentLabel(p.habits)}</b></td>
                    <td className="text-right">
                      <button className="link" onClick={() => { goToWeek(w.weekStart); openWeek(); }}>Open</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      <p className="text-[11px] mt-2" style={{ color: theme.subtext }}>
        A week counts in the month where its Thursday falls. Totals add up all tasks and habit ticks. Empty and future weeks are left out.
      </p>
    </div>
  );
}
