import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { ProgressRing, IconBtn } from "./Shared";
import { TextInputModal, ConfirmModal } from "./Modals";
import { getDayStats } from "../utils/calculations";
import { useTracker } from "../context/TrackerContext";
import type { Day, ThemeTokens } from "../types/tracker";

type ModalState = { type: "add" } | { type: "edit"; id: string; title: string } | { type: "delete"; id: string; title: string } | null;

export function DayCard({ theme, day }: { theme: ThemeTokens; day: Day }) {
  const { toggleTask, addTask, updateTask, deleteTask } = useTracker();
  const [modal, setModal] = useState<ModalState>(null);
  const stats = getDayStats(day.tasks);

  return (
    <div className="day-card rounded-lg overflow-hidden flex flex-col" style={{ border: `1px solid ${theme.border}`, background: theme.surface }}>
      <div className="px-3 py-2 text-center" style={{ background: theme.header, color: theme.headerText }}>
        <div className="font-semibold text-sm">{day.dayName}</div>
        <div className="text-[11px] opacity-80">{day.date}</div>
      </div>

      <div className="flex flex-col items-center py-3" style={{ borderBottom: `1px solid ${theme.border}` }}>
        <ProgressRing percent={stats.percentage} size={64} stroke={7} color={theme.accent} track={theme.track} />
      </div>

      <div className="px-3 pt-2 text-[11px] font-semibold" style={{ color: theme.subtext }}>
        Tasks
      </div>
      <div className="day-list px-3 py-1 flex-1 overflow-y-auto" style={{ maxHeight: 260 }}>
        {day.tasks.length === 0 ? (
          <p className="text-xs italic py-2" style={{ color: theme.subtext }}>
            No tasks yet.
          </p>
        ) : (
          day.tasks.map((t) => (
            <div key={t.id} className="flex items-center gap-2 py-1" style={{ borderBottom: `1px dashed ${theme.border}` }}>
              <input
                type="checkbox"
                checked={t.completed}
                aria-label={t.title}
                onChange={() => toggleTask(day.index, t.id)}
                style={{ accentColor: theme.accent, width: 15, height: 15, flexShrink: 0 }}
              />
              <span
                className="text-xs flex-1"
                style={{ color: t.completed ? theme.subtext : theme.text, textDecoration: t.completed ? "line-through" : "none" }}
              >
                {t.title}
              </span>
              <div className="flex gap-0.5 no-print">
                <IconBtn
                  icon={Pencil}
                  theme={theme}
                  size={11}
                  title="Edit task"
                  style={{ width: 20, height: 20 }}
                  onClick={() => setModal({ type: "edit", id: t.id, title: t.title })}
                />
                <IconBtn
                  icon={Trash2}
                  theme={theme}
                  size={11}
                  title="Delete task"
                  style={{ width: 20, height: 20 }}
                  onClick={() => setModal({ type: "delete", id: t.id, title: t.title })}
                />
              </div>
            </div>
          ))
        )}
      </div>

      <div className="px-3 pb-2 pt-1 no-print">
        <button onClick={() => setModal({ type: "add" })} className="flex items-center gap-1 text-xs font-medium" style={{ color: theme.accent }}>
          <Plus size={13} /> Add task
        </button>
      </div>

      <div className="px-3 py-2 text-[11px]" style={{ borderTop: `1px solid ${theme.border}`, color: theme.subtext }}>
        <div className="flex justify-between mb-1">
          <span>
            Done <b style={{ color: theme.text }}>{stats.completed}</b>
          </span>
          <span>
            Left <b style={{ color: theme.text }}>{stats.left}</b>
          </span>
          <span>
            Total <b style={{ color: theme.text }}>{stats.total}</b>
          </span>
        </div>
        <div className="rounded-full overflow-hidden" style={{ background: theme.track, height: 6 }}>
          <div style={{ width: `${stats.percentage}%`, background: theme.accent, height: "100%" }} />
        </div>
      </div>

      {modal?.type === "add" && (
        <TextInputModal
          title={`Add task — ${day.dayName}`}
          label="Task name"
          theme={theme}
          confirmLabel="Add"
          onSubmit={(title) => addTask(day.index, title)}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === "edit" && (
        <TextInputModal
          title="Edit task"
          label="Task name"
          theme={theme}
          initialValue={modal.title}
          confirmLabel="Save"
          onSubmit={(title) => updateTask(day.index, modal.id, title)}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === "delete" && (
        <ConfirmModal
          title="Delete task"
          theme={theme}
          confirmLabel="Delete"
          message={`Delete "${modal.title}"?`}
          onConfirm={() => deleteTask(day.index, modal.id)}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
