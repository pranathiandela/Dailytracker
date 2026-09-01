import { useState } from "react";
import { Pencil, Plus, Trash2, Trophy } from "lucide-react";
import { IconBtn } from "./Shared";
import { TextInputModal, ConfirmModal } from "./Modals";
import { getHabitPercentage } from "../utils/calculations";
import { useTracker } from "../context/TrackerContext";
import type { ThemeTokens } from "../types/tracker";

const DAY_LETTERS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type ModalState =
  | { type: "add" }
  | { type: "rename"; id: string; name: string }
  | { type: "delete"; id: string; name: string }
  | null;

export function HabitTracker({ theme }: { theme: ThemeTokens }) {
  const { habits, currentWeek, toggleHabit, addHabit, updateHabit, deleteHabit } = useTracker();
  const [modal, setModal] = useState<ModalState>(null);

  return (
    <div className="rounded-lg overflow-hidden" style={{ border: `1px solid ${theme.border}`, background: theme.surface }}>
      <div className="px-3 py-2 font-semibold text-sm" style={{ background: theme.header, color: theme.headerText }}>
        Habit tracker
      </div>
      <div className="habit-table-wrap">
        <table className="w-full text-xs" style={{ borderCollapse: "collapse", minWidth: 560 }}>
          <thead>
            <tr style={{ color: theme.subtext }}>
              <th className="text-left font-semibold px-3 py-2" style={{ minWidth: 150 }}>
                Habit
              </th>
              {DAY_LETTERS.map((d) => (
                <th key={d} className="font-semibold px-1 py-2 text-center">
                  {d}
                </th>
              ))}
              <th className="text-left font-semibold px-3 py-2" style={{ minWidth: 110 }}>
                Progress
              </th>
              <th style={{ width: 60 }} />
            </tr>
          </thead>
          <tbody>
            {habits.map((h) => {
              const bools = currentWeek.habitCompletion[h.id] ?? [false, false, false, false, false, false, false];
              const pct = getHabitPercentage(bools);
              return (
                <tr key={h.id} style={{ borderTop: `1px solid ${theme.border}` }}>
                  <td className="px-3 py-1.5 font-medium" style={{ color: theme.text }}>
                    {h.name}
                  </td>
                  {bools.map((v, i) => (
                    <td key={i} className="text-center px-1">
                      <input
                        type="checkbox"
                        checked={v}
                        aria-label={`${h.name} on ${DAY_LETTERS[i]}`}
                        onChange={() => toggleHabit(h.id, i)}
                        style={{ accentColor: theme.accent, width: 15, height: 15 }}
                      />
                    </td>
                  ))}
                  <td className="px-3 py-1.5">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 rounded-full overflow-hidden" style={{ background: theme.track, height: 7 }}>
                        <div style={{ width: `${pct}%`, background: theme.accent, height: "100%" }} />
                      </div>
                      <span style={{ color: theme.subtext, minWidth: 28 }}>{pct}%</span>
                      {pct >= 80 ? <Trophy size={12} color="#d4a017" /> : null}
                    </div>
                  </td>
                  <td className="px-2">
                    <div className="flex gap-1 justify-end no-print">
                      <IconBtn icon={Pencil} theme={theme} title="Rename habit" onClick={() => setModal({ type: "rename", id: h.id, name: h.name })} />
                      <IconBtn icon={Trash2} theme={theme} title="Delete habit" onClick={() => setModal({ type: "delete", id: h.id, name: h.name })} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="px-3 py-2 no-print">
        <button onClick={() => setModal({ type: "add" })} className="flex items-center gap-1 text-xs font-medium" style={{ color: theme.accent }}>
          <Plus size={14} /> Add habit
        </button>
      </div>

      {modal?.type === "add" && (
        <TextInputModal title="Add habit" label="Habit name" theme={theme} confirmLabel="Add" onSubmit={(name) => addHabit(name)} onClose={() => setModal(null)} />
      )}
      {modal?.type === "rename" && (
        <TextInputModal
          title="Rename habit"
          label="Habit name"
          theme={theme}
          initialValue={modal.name}
          confirmLabel="Save"
          onSubmit={(name) => updateHabit(modal.id, name)}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === "delete" && (
        <ConfirmModal
          title="Delete habit"
          theme={theme}
          confirmLabel="Delete"
          message={`Delete "${modal.name}"? This removes it from every week.`}
          onConfirm={() => deleteHabit(modal.id)}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
