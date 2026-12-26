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
  /** second chart series (habits) */
  habit: string;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
}

export interface Day {
  index: number; // 0 = Monday
  dayName: string;
  date: string; // dd.mm.yyyy
  tasks: Task[];
}

export interface Habit {
  id: string;
  name: string;
  /** Monday (yyyy-mm-dd) of the week the habit was created */
  startWeek: string;
}

/** habit id -> 7 booleans (Mon..Sun) */
export type HabitCompletion = Record<string, boolean[]>;

export interface WeekData {
  weekStart: string;
  weeklyFocus: string;
  reward: string;
  affirmation: string;
  tasks: Task[][]; // 7 lists, Mon..Sun
  habitCompletion: HabitCompletion;
}

export interface TrackerData {
  habits: Habit[];
  weeks: Record<string, WeekData>;
}

export interface Profile {
  displayName: string;
  avatar: string;
  theme: ThemeName;
  autoSave: boolean;
}

export interface DayStats {
  total: number;
  completed: number;
  left: number;
  percentage: number;
}
