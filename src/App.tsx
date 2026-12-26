import { useRef, useState } from "react";
import { Header, type View } from "./components/Header";
import { WeekNavigation } from "./components/WeekNavigation";
import { WeeklyControls } from "./components/WeeklyControls";
import { OverallProgress } from "./components/OverallProgress";
import { HabitTracker } from "./components/HabitTracker";
import { DayCard } from "./components/DayCard";
import { Dashboard } from "./components/Dashboard";
import { ProfilePage } from "./components/ProfilePage";
import { Toast } from "./components/Toast";
import { THEMES } from "./data/defaults";
import { useTracker } from "./context/TrackerContext";
import { DAY_NAMES, addDays, parseISO, toDisplay } from "./utils/dates";

export default function App() {
  const { profile, currentWeek, weekKey, loadError, reload } = useTracker();
  const [view, setView] = useState<View>("tracker");
  const [toast, setToast] = useState("");
  const timerRef = useRef<number>();

  function showToast(msg: string) {
    setToast(msg);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setToast(""), 2500);
  }

  if (loadError)
    return (
      <div className="p-6 text-sm">
        <p className="mb-2">Couldn't load your data: {loadError}</p>
        <p className="mb-3">Check your connection, and that supabase/schema.sql has been run.</p>
        <button className="link" onClick={reload}>Try again</button>
      </div>
    );
  if (!profile) return <p className="p-6 text-sm">Loading your tracker…</p>;

  const theme = THEMES[profile.theme] ?? THEMES.green;
  const monday = parseISO(weekKey);

  return (
    <div style={{ background: theme.page, minHeight: "100vh", color: theme.text }} className="app-shell">
      <Header theme={theme} view={view} onView={setView} />

      {view === "tracker" && (
        <>
          <WeekNavigation theme={theme} />
          <WeeklyControls theme={theme} showToast={showToast} />
          <div className="mb-4">
            <div className="mb-3">
              <OverallProgress theme={theme} />
            </div>
            <HabitTracker theme={theme} />
          </div>
          <div className="days-row">
            {DAY_NAMES.map((dayName, index) => (
              <DayCard
                key={`${weekKey}-${index}`}
                theme={theme}
                day={{ index, dayName, date: toDisplay(addDays(monday, index)), tasks: currentWeek.tasks[index] }}
              />
            ))}
          </div>
        </>
      )}
      {view === "dashboard" && <Dashboard theme={theme} openWeek={() => setView("tracker")} />}
      {view === "profile" && <ProfilePage theme={theme} showToast={showToast} />}

      <Toast message={toast} color={theme.accent} />
    </div>
  );
}
