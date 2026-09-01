export type ThemeName = "green" | "pink" | "black" | "blue" | "sand" | "lavender";

export interface ThemeTokens {
  label: string;
  header: string;
  headerSoft: string;
  headerText: string;
  page: string;
  surface: string;
  highlight: string;
  accent: string;
  accentSoft: string;
  text: string;
  subtext: string;
  border: string;
  track: string;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
}

export interface Day {
  id: string;
  date: string; // dd.mm.yyyy display string
  dayName: string;
  tasks: Task[];
}

export interface Habit {
  id: string;
  name: string;
}

/** Per-week checkbox state for a habit, keyed by habit id -> 7 booleans (Mon..Sun) */
export type HabitCompletion = Record<string, boolean[]>;

export interface WeekData {
  weekStart: string; // ISO date (Monday), e.g. "2026-08-24"
  weeklyFocus: string;
  reward: string;
  affirmation: string;
  days: Day[];
  habitCompletion: HabitCompletion;
}

export interface TrackerStorage {
  version: number;
  theme: ThemeName;
  autoSave: boolean;
  habits: Habit[];
  weeks: Record<string, WeekData>;
}

export interface DayStats {
  total: number;
  completed: number;
  left: number;
  percentage: number;
}

export interface WeekStats {
  total: number;
  completed: number;
  remaining: number;
  percentage: number;
}
