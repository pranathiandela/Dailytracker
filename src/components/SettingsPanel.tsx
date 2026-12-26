import { useRef, useState } from "react";
import { Download, Printer, RotateCcw, Upload } from "lucide-react";
import { ModalShell, ConfirmModal } from "./Modals";
import { THEMES } from "../data/defaults";
import { useTracker } from "../context/TrackerContext";
import type { ThemeTokens, ThemeName } from "../types/tracker";

type Pending = { title: string; message: string; label: string; run: () => Promise<void> } | null;

export function SettingsPanel({ theme, onClose }: { theme: ThemeTokens; onClose: () => void }) {
  const tracker = useTracker();
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Pending>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const autoSave = tracker.profile!.autoSave;

  async function perform(run: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await run();
    } catch (e) {
      setError(`That didn't work: ${(e as Error).message}`);
    }
    setBusy(false);
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    try {
      const next = await tracker.readImport(file);
      setPending({
        title: "Import data",
        label: "Replace my data",
        message: `This replaces ALL your current data with ${Object.keys(next.weeks).length} week(s) and ${next.habits.length} habit(s) from the file.`,
        run: () => tracker.replaceEverything(next),
      });
    } catch {
      setError("That file doesn't look like valid tracker data. Nothing was changed.");
    }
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
                border: tracker.profile!.theme === key ? `2px solid ${theme.accent}` : `1px solid ${theme.border}`,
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
        <input type="checkbox" checked={autoSave} onChange={(e) => void perform(() => tracker.updateProfile({ autoSave: e.target.checked }))} />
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
          disabled={busy}
          onClick={() => setPending({ title: "Restore sample data", label: "Reset everything", message: "This deletes every week, habit and task in your account and restores the sample data. This can't be undone.", run: tracker.resetToSample })}
          className="flex items-center justify-center gap-1 px-3 py-2 rounded-md text-xs font-medium"
          style={{ border: "1px solid #e0b4b4", color: "#c0392b" }}
        >
          <RotateCcw size={14} /> Reset to sample
        </button>
        <button
          disabled={busy}
          onClick={() => setPending({ title: "Start empty", label: "Delete everything", message: "This deletes every week, habit and task in your account. This can't be undone.", run: tracker.startEmpty })}
          className="col-span-2 px-3 py-2 rounded-md text-xs font-medium"
          style={{ border: "1px solid #e0b4b4", color: "#c0392b" }}
        >
          Delete all data and start empty
        </button>
      </div>
      {error ? (
        <p role="alert" className="text-xs mt-1" style={{ color: "#c0392b" }}>
          {error}
        </p>
      ) : null}
      <p className="text-[11px] mt-2" style={{ color: theme.subtext }}>
        {autoSave ? "Changes are saved to your account automatically." : "Auto-save is off: press Save on the Tracker page to keep changes."}
      </p>

      {pending && (
        <ConfirmModal
          title={pending.title}
          theme={theme}
          confirmLabel={pending.label}
          message={pending.message}
          onConfirm={() => void perform(pending.run)}
          onClose={() => setPending(null)}
        />
      )}
    </ModalShell>
  );
}
