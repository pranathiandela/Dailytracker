import { useState } from "react";
import { CalendarDays, Settings } from "lucide-react";
import { IconBtn } from "./Shared";
import { SettingsPanel } from "./SettingsPanel";
import { THEMES } from "../data/defaults";
import { useTracker } from "../context/TrackerContext";
import type { ThemeName, ThemeTokens } from "../types/tracker";

export type View = "tracker" | "dashboard" | "profile";

export function Header({ theme, view, onView }: { theme: ThemeTokens; view: View; onView: (v: View) => void }) {
  const { profile, email, status, setTheme } = useTracker();
  const [showSettings, setShowSettings] = useState(false);
  const statusText = { saved: "All changes saved", unsaved: "Unsaved changes", saving: "Saving…", error: "Couldn't save" }[status];

  return (
    <div className="mb-3 no-print">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
        <h1 className="text-lg font-bold flex items-center gap-2">
          <CalendarDays size={18} color={theme.accent} /> Daily &amp; Weekly Tracker
        </h1>
        <div className="theme-swatches">
          {(Object.entries(THEMES) as [ThemeName, ThemeTokens][]).map(([key, t]) => (
            <button
              key={key}
              onClick={() => setTheme(key)}
              title={`${t.label} theme`}
              aria-label={`${t.label} theme`}
              style={{
                width: 22,
                height: 22,
                borderRadius: 999,
                background: t.header,
                border: profile?.theme === key ? `2px solid ${theme.text}` : "2px solid transparent",
                flexShrink: 0,
              }}
            />
          ))}
          <IconBtn icon={Settings} theme={theme} title="Settings" onClick={() => setShowSettings(true)} style={{ width: 30, height: 30 }} size={16} />
        </div>
      </div>
      <nav className="flex items-center gap-1 flex-wrap" style={{ borderBottom: `1px solid ${theme.border}` }}>
        {(["tracker", "dashboard", "profile"] as View[]).map((v) => (
          <button
            key={v}
            onClick={() => onView(v)}
            aria-current={view === v ? "page" : undefined}
            className="px-3 py-1.5 text-sm font-medium"
            style={{ borderBottom: `2px solid ${view === v ? theme.accent : "transparent"}`, color: view === v ? theme.text : theme.subtext }}
          >
            {v === "profile" ? `${profile?.avatar} ${profile?.displayName || email}` : v === "tracker" ? "Tracker" : "Dashboard"}
          </button>
        ))}
        <span className="ml-auto text-xs py-1" role="status" style={{ color: status === "error" ? "#c0392b" : theme.subtext }}>
          {statusText}
        </span>
      </nav>
      {showSettings && <SettingsPanel theme={theme} onClose={() => setShowSettings(false)} />}
    </div>
  );
}
