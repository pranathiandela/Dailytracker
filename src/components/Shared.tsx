import type { LucideIcon } from "lucide-react";
import type { ThemeTokens } from "../types/tracker";

export function ProgressRing({
  percent,
  size = 60,
  stroke = 7,
  color,
  track,
  fontSize = 14,
}: {
  percent: number;
  size?: number;
  stroke?: number;
  color: string;
  track: string;
  fontSize?: number;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.max(0, Math.min(100, percent)) / 100) * c;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.4s ease" }}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 700,
          fontSize,
          color: "#20241d",
        }}
      >
        {Math.round(percent)}%
      </div>
    </div>
  );
}

export function IconBtn({
  icon: Icon,
  onClick,
  title,
  size = 14,
  style = {},
  theme,
}: {
  icon: LucideIcon;
  onClick: () => void;
  title: string;
  size?: number;
  style?: React.CSSProperties;
  theme: ThemeTokens;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className="inline-flex items-center justify-center rounded-md"
      style={{ width: 26, height: 26, border: `1px solid ${theme.border}`, background: theme.surface, color: theme.subtext, ...style }}
    >
      <Icon size={size} />
    </button>
  );
}

export function Field({
  label,
  icon: Icon,
  value,
  onChange,
  theme,
  placeholder,
}: {
  label: string;
  icon?: LucideIcon;
  value: string;
  onChange: (value: string) => void;
  theme: ThemeTokens;
  placeholder?: string;
}) {
  return (
    <div className="field-card flex flex-col justify-center rounded-md px-3 py-2" style={{ background: theme.surface, border: `1px solid ${theme.border}` }}>
      <label className="flex items-center gap-1 text-xs font-semibold mb-1" style={{ color: theme.subtext }}>
        {Icon ? <Icon size={12} /> : null} {label}
      </label>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className="bg-transparent outline-none text-sm font-medium"
        style={{ color: theme.text }}
      />
    </div>
  );
}
