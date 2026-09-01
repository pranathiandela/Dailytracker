import { useState } from "react";
import { CalendarDays, Settings } from "lucide-react";
import { IconBtn } from "./Shared";
import { SettingsPanel } from "./SettingsPanel";
import { THEMES } from "../data/defaults";
import { useTracker } from "../context/TrackerContext";
import type { ThemeName, ThemeTokens } from "../types/tracker";

export function Header({ theme }: { theme: ThemeTokens }) {
  const { theme: themeName, setTheme } = useTracker();
  const [showSettings, setShowSettings] = useState(false);

  return (
    <div className="flex items-center justify-between gap-2 flex-wrap mb-3 no-print">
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
              border: themeName === key ? `2px solid ${theme.text}` : "2px solid transparent",
              flexShrink: 0,
            }}
          />
        ))}
        <IconBtn icon={Settings} theme={theme} title="Settings" onClick={() => setShowSettings(true)} style={{ width: 30, height: 30 }} size={16} />
      </div>

      {showSettings && <SettingsPanel theme={theme} onClose={() => setShowSettings(false)} />}
    </div>
  );
}
