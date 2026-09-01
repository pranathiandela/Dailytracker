import { useRef, useState } from "react";
import { Download, Printer, RotateCcw, Upload } from "lucide-react";
import { ModalShell, ConfirmModal } from "./Modals";
import { THEMES } from "../data/defaults";
import { useTracker } from "../context/TrackerContext";
import type { ThemeTokens, ThemeName } from "../types/tracker";

export function SettingsPanel({ theme, onClose }: { theme: ThemeTokens; onClose: () => void }) {
  const tracker = useTracker();
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState("");

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await tracker.importData(file);
      setImportError("");
    } catch {
      setImportError("That file doesn't look like valid tracker data.");
    }
    e.target.value = "";
  }

  return (
    <ModalShell title="Settings" onClose={onClose} theme={theme}>
      <div className="mb-4">
        <p className="text-xs font-semibold mb-2" style={{ color: theme.subtext }}>
          Theme
        </p>
        <div className="theme-grid">
          {(Object.entries(THEMES) as [ThemeName, ThemeTokens][]).map(([key, t]) => (
            <button
              key={key}
              onClick={() => tracker.setTheme(key)}
              className="rounded-md py-2 text-xs font-medium flex flex-col items-center gap-1"
              style={{
                border: tracker.theme === key ? `2px solid ${theme.accent}` : `1px solid ${theme.border}`,
                background: t.surface,
                color: t.text,
              }}
            >
              <span style={{ width: 18, height: 18, borderRadius: 999, background: t.header, display: "inline-block" }} />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <label className="flex items-center justify-between mb-4 text-sm" style={{ color: theme.text }}>
        Auto-save while editing
        <input type="checkbox" checked={tracker.autoSave} onChange={(e) => tracker.setAutoSave(e.target.checked)} />
      </label>

      <div className="grid grid-cols-2 gap-2 mb-2">
        <button
          onClick={tracker.exportData}
          className="flex items-center justify-center gap-1 px-3 py-2 rounded-md text-xs font-medium"
          style={{ border: `1px solid ${theme.border}`, color: theme.text }}
        >
          <Download size={14} /> Export data
        </button>
        <button
          onClick={() => fileRef.current?.click()}
          className="flex items-center justify-center gap-1 px-3 py-2 rounded-md text-xs font-medium"
          style={{ border: `1px solid ${theme.border}`, color: theme.text }}
        >
          <Upload size={14} /> Import data
        </button>
        <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleImport} />
        <button
          onClick={() => window.print()}
          className="flex items-center justify-center gap-1 px-3 py-2 rounded-md text-xs font-medium"
          style={{ border: `1px solid ${theme.border}`, color: theme.text }}
        >
          <Printer size={14} /> Print week
        </button>
        <button
          onClick={() => setConfirmReset(true)}
          className="flex items-center justify-center gap-1 px-3 py-2 rounded-md text-xs font-medium"
          style={{ border: "1px solid #e0b4b4", color: "#c0392b" }}
        >
          <RotateCcw size={14} /> Reset all data
        </button>
      </div>
      {importError ? (
        <p className="text-xs mt-1" style={{ color: "#c0392b" }}>
          {importError}
        </p>
      ) : null}
      <p className="text-[11px] mt-2" style={{ color: theme.subtext }}>
        Data is saved automatically to this browser's local storage.
      </p>

      {confirmReset && (
        <ConfirmModal
          title="Reset all data"
          theme={theme}
          confirmLabel="Reset everything"
          message="This clears every week, habit, and task, and restores the original demo data. This can't be undone."
          onConfirm={tracker.resetAllData}
          onClose={() => setConfirmReset(false)}
        />
      )}
    </ModalShell>
  );
}
