import { useState } from "react";
import { CalendarDays, Gift, Save, Sparkles, Target, Trash2 } from "lucide-react";
import { Field } from "./Shared";
import { ConfirmModal } from "./Modals";
import { useTracker } from "../context/TrackerContext";
import type { ThemeTokens } from "../types/tracker";

export function WeeklyControls({ theme, showToast }: { theme: ThemeTokens; showToast: (msg: string) => void }) {
  const { weekKey, currentWeek, goToDate, setWeekField, clearCurrentWeek, saveNow } = useTracker();
  const [confirmClear, setConfirmClear] = useState(false);

  function onPickDate(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.value) return;
    const [y, m, d] = e.target.value.split("-").map(Number);
    goToDate(new Date(y, m - 1, d));
  }

  async function handleSave() {
    showToast((await saveNow()) ? "Saved ✓" : "Couldn't save. Check your connection.");
  }

  function handleClear() {
    clearCurrentWeek();
    showToast("Week cleared");
  }

  return (
    <div className="flex flex-wrap gap-3 mb-4">
      <div className="field-card rounded-lg p-3 flex flex-col gap-2" style={{ background: theme.surface, border: `1px solid ${theme.border}` }}>
        <label htmlFor="week-start-input" className="flex items-center gap-1 text-xs font-semibold" style={{ color: theme.subtext }}>
          <CalendarDays size={12} /> Start of the week
        </label>
        <input
          id="week-start-input"
          key={weekKey}
          type="date"
          defaultValue={weekKey}
          onChange={onPickDate}
          className="text-sm rounded-md px-2 py-1.5 outline-none"
          style={{ border: `1px solid ${theme.border}`, color: theme.text, background: theme.surface }}
        />
        <div className="flex gap-2 mt-1 no-print">
          <button onClick={handleSave} className="flex-1 flex items-center justify-center gap-1 rounded-md py-1.5 text-xs font-medium" style={{ background: theme.accent, color: "#fff" }}>
            <Save size={13} /> Save
          </button>
          <button
            onClick={() => setConfirmClear(true)}
            className="flex-1 flex items-center justify-center gap-1 rounded-md py-1.5 text-xs font-medium"
            style={{ border: `1px solid ${theme.border}`, color: theme.text }}
          >
            <Trash2 size={13} /> Clear
          </button>
        </div>
      </div>

      <Field label="Weekly focus" icon={Target} value={currentWeek.weeklyFocus} onChange={(v) => setWeekField("weeklyFocus", v)} theme={theme} placeholder="e.g. Friday's presentation" />
      <Field label="Reward" icon={Gift} value={currentWeek.reward} onChange={(v) => setWeekField("reward", v)} theme={theme} placeholder="e.g. New hoodie" />
      <Field label="Affirmation" icon={Sparkles} value={currentWeek.affirmation} onChange={(v) => setWeekField("affirmation", v)} theme={theme} placeholder="e.g. One step at a time." />

      {confirmClear && (
        <ConfirmModal
          title="Clear this week"
          theme={theme}
          confirmLabel="Clear week"
          message="This unchecks every task and habit for this week only. Tasks and habits themselves are kept."
          onConfirm={handleClear}
          onClose={() => setConfirmClear(false)}
        />
      )}
    </div>
  );
}
