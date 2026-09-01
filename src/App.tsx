import { useRef, useState } from "react";
import { Header } from "./components/Header";
import { WeekNavigation } from "./components/WeekNavigation";
import { WeeklyControls } from "./components/WeeklyControls";
import { OverallProgress } from "./components/OverallProgress";
import { HabitTracker } from "./components/HabitTracker";
import { DayCard } from "./components/DayCard";
import { Toast } from "./components/Toast";
import { THEMES } from "./data/defaults";
import { useTracker } from "./context/TrackerContext";

export default function App() {
  const { theme: themeName, currentWeek } = useTracker();
  const theme = THEMES[themeName];
  const [toast, setToast] = useState("");
  const timerRef = useRef<number | undefined>(undefined);

  function showToast(msg: string) {
    setToast(msg);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setToast(""), 1800);
  }

  return (
    <div style={{ background: theme.page, minHeight: "100vh", color: theme.text }} className="app-shell">
      <Header theme={theme} />
      <WeekNavigation theme={theme} />
      <WeeklyControls theme={theme} showToast={showToast} />

      <div className="mb-4">
        <div className="flex flex-wrap gap-3 mb-3">
          <OverallProgress theme={theme} />
        </div>
        <HabitTracker theme={theme} />
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2">
        {currentWeek.days.map((d) => (
          <DayCard key={d.id} theme={theme} day={d} />
        ))}
      </div>

      <Toast message={toast} color={theme.accent} />
    </div>
  );
}
