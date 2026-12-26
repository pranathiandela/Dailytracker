import { useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import type { ThemeTokens } from "../types/tracker";

/** Open dialogs, so Esc closes only the one on top. */
const openModals: symbol[] = [];

export function ModalShell({
  title,
  onClose,
  children,
  theme,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  theme: ThemeTokens;
}) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const id = Symbol();
    openModals.push(id);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || openModals[openModals.length - 1] !== id) return;
      e.stopImmediatePropagation();
      close.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      openModals.splice(openModals.indexOf(id), 1);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-4 no-print"
      style={{ background: "rgba(0,0,0,0.4)", zIndex: 50 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="rounded-lg w-full shadow-lg"
        style={{ maxWidth: 400, background: theme.surface, border: `1px solid ${theme.border}` }}
      >
        <div className="flex items-center justify-between px-4 py-3 rounded-t-lg" style={{ background: theme.header, color: theme.headerText }}>
          <h3 className="font-semibold text-sm">{title}</h3>
          <button aria-label="Close" onClick={onClose} className="opacity-90 hover:opacity-100">
            <X size={16} />
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

export function TextInputModal({
  title,
  label,
  initialValue = "",
  confirmLabel = "Save",
  onSubmit,
  onClose,
  theme,
}: {
  title: string;
  label: string;
  initialValue?: string;
  confirmLabel?: string;
  onSubmit: (value: string) => void;
  onClose: () => void;
  theme: ThemeTokens;
}) {
  const [val, setVal] = useState(initialValue);
  const [error, setError] = useState("");

  const submit = () => {
    if (!val.trim()) {
      setError("This field can't be empty.");
      return;
    }
    onSubmit(val.trim());
    onClose();
  };

  return (
    <ModalShell title={title} onClose={onClose} theme={theme}>
      <label className="text-xs font-semibold" style={{ color: theme.subtext }}>
        {label}
      </label>
      <input
        autoFocus
        type="text"
        value={val}
        onChange={(e) => {
          setVal(e.target.value);
          setError("");
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit();
        }}
        className="w-full mt-1 mb-1 px-3 py-2 rounded-md text-sm outline-none"
        style={{ border: `1px solid ${theme.border}`, color: theme.text }}
      />
      {error ? (
        <p className="text-xs mb-2" style={{ color: "#c0392b" }}>
          {error}
        </p>
      ) : null}
      <div className="flex justify-end gap-2 mt-3">
        <button onClick={onClose} className="px-3 py-1.5 rounded-md text-sm" style={{ border: `1px solid ${theme.border}`, color: theme.text }}>
          Cancel
        </button>
        <button onClick={submit} className="px-3 py-1.5 rounded-md text-sm font-medium" style={{ background: theme.accent, color: "#fff" }}>
          {confirmLabel}
        </button>
      </div>
    </ModalShell>
  );
}

export function ConfirmModal({
  title,
  message,
  confirmLabel = "Confirm",
  danger = true,
  onConfirm,
  onClose,
  theme,
}: {
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  theme: ThemeTokens;
}) {
  return (
    <ModalShell title={title} onClose={onClose} theme={theme}>
      <p className="text-sm mb-4" style={{ color: theme.text }}>
        {message}
      </p>
      <div className="flex justify-end gap-2">
        <button onClick={onClose} className="px-3 py-1.5 rounded-md text-sm" style={{ border: `1px solid ${theme.border}`, color: theme.text }}>
          Cancel
        </button>
        <button
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className="px-3 py-1.5 rounded-md text-sm font-medium"
          style={{ background: danger ? "#c0392b" : theme.accent, color: "#fff" }}
        >
          {confirmLabel}
        </button>
      </div>
    </ModalShell>
  );
}
