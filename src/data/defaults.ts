import type { HabitCompletion, ThemeName, ThemeTokens, TrackerData, WeekData } from "../types/tracker";
import { newId } from "../utils/ids";

export const THEMES: Record<ThemeName, ThemeTokens> = {
  green: {
    label: "Green",
    header: "#7fb069",
    headerSoft: "#a9cf95",
    headerText: "#182913",
    page: "#f7faf5",
    surface: "#ffffff",
    highlight: "#e7f3e0",
    accent: "#5f9a49",
    accentSoft: "#cfe6c1",
    text: "#20281c",
    subtext: "#66755d",
    border: "#dbe9d2",
    track: "#e7f1e0",
    habit: "#3b6fb6",
  },
  pink: {
    label: "Pink",
    header: "#e8a4bb",
    headerSoft: "#f2c3d3",
    headerText: "#3a1522",
    page: "#fdf7f9",
    surface: "#ffffff",
    highlight: "#fbe9ef",
    accent: "#d9748f",
    accentSoft: "#f0c1cf",
    text: "#341620",
    subtext: "#916773",
    border: "#f2d7e0",
    track: "#fbe7ee",
    habit: "#5b6fc0",
  },
  black: {
    label: "Black",
    header: "#1a1a1a",
    headerSoft: "#333333",
    headerText: "#ffffff",
    page: "#f5f5f5",
    surface: "#ffffff",
    highlight: "#ececec",
    accent: "#1a1a1a",
    accentSoft: "#b6b6b6",
    text: "#1a1a1a",
    subtext: "#6b6b6b",
    border: "#e2e2e2",
    track: "#ececec",
    habit: "#d9822b",
  },
  blue: {
    label: "Blue",
    header: "#5b8fc7",
    headerSoft: "#8fb4dc",
    headerText: "#0f1f2e",
    page: "#f5f9fc",
    surface: "#ffffff",
    highlight: "#e5eff9",
    accent: "#3f74ad",
    accentSoft: "#bcd6ec",
    text: "#132433",
    subtext: "#5c7488",
    border: "#d7e6f2",
    track: "#e6f0f8",
    habit: "#d9822b",
  },
  sand: {
    label: "Sand",
    header: "#c9a774",
    headerSoft: "#dcc198",
    headerText: "#2c1f0f",
    page: "#faf7f2",
    surface: "#ffffff",
    highlight: "#f3e9d8",
    accent: "#a9814a",
    accentSoft: "#e3cda0",
    text: "#2c2210",
    subtext: "#8a7452",
    border: "#ecdfc7",
    track: "#f2e8d6",
    habit: "#2a78d6",
  },
  lavender: {
    label: "Lavender",
    header: "#a690d1",
    headerSoft: "#c4b3e2",
    headerText: "#241a37",
    page: "#f9f7fc",
    surface: "#ffffff",
    highlight: "#ece4f7",
    accent: "#7e5bb5",
    accentSoft: "#d3c1ea",
    text: "#271c38",
    subtext: "#7c6a92",
    border: "#e5daf2",
    track: "#ede4f7",
    habit: "#008f6b",
  },
};

const SAMPLE_HABITS = ["Wake up at 6:30", "Drink 2L of water", "Cold shower", "Gym", "Reading 10 pages", "Budget tracking", "Studying", "Meditation"];

const DEMO_HABIT_COMPLETION: HabitCompletion = {
  "sample-h1": [false, true, false, false, false, false, false],
  "sample-h2": [true, true, true, true, true, false, true],
  "sample-h3": [true, false, true, false, true, false, true],
  "sample-h4": [false, true, true, false, true, false, true],
  "sample-h5": [true, false, true, false, false, true, false],
  "sample-h6": [true, true, false, true, false, true, false],
  "sample-h7": [false, true, false, false, true, false, false],
  "sample-h8": [true, true, true, false, true, true, true],
};

const DEMO_TASK_LISTS: [string, boolean][][] = [
  [["Check email", false], ["Grocery shopping", false], ["Weekly budget planning", false], ["Meet up with friends", true], ["Create an IG story", true], ["Post TikTok video", true], ["Delivery pickup", true]],
  [["Clean kitchen", true], ["Piano practice", true], ["Vacuum the house", true], ["Meet up with friends", true], ["Create an IG story", true], ["Research flight deals", true], ["Therapy session", true], ["Grocery shopping", true], ["Vacuum the house", true], ["Meet up with friends", true]],
  [["Gym workout", false], ["Project progress analysis", true], ["Laundry", false], ["Meet up with friends", false], ["Create an IG story", false], ["Research flight deals", true], ["Therapy session", false], ["Delivery pickup", true]],
  [["Meal preparation", false], ["Grocery shopping", false], ["Study for next week's exam", false], ["Meet up with friends", false], ["Create an IG story", false], ["Research flight deals", true], ["Delivery pickup", false], ["Bake a cake", false]],
  [["Yoga session", false], ["Coffee with management", false], ["Read industry news", false], ["Meet up with friends", true], ["Create an IG story", true], ["Research flight deals", true], ["Therapy session", true], ["Delivery pickup", true], ["Post TikTok video", false]],
  [["Pay electricity bill", false], ["Grocery shopping", false], ["Vacuum the house", false], ["Meet up with friends", true], ["Create an IG story", false], ["Research flight deals", false], ["Therapy session", true], ["Delivery pickup", true], ["Post TikTok video", true]],
  [["Learn SEO basics", true], ["Bike trip", true], ["Laundry", true], ["Meet up with friends", true], ["Create an IG story", true], ["Post TikTok video", true], ["Delivery pickup", true], ["Vacuum the house", true]],
];

export function makeWeek(key: string): WeekData {
  return {
    weekStart: key,
    weeklyFocus: "",
    reward: "",
    affirmation: "",
    tasks: Array.from({ length: 7 }, () => []),
    habitCompletion: {},
  };
}

/** Sample data for new accounts, placed in the given (current) week. */
export function buildSampleData(weekKey: string): TrackerData {
  return {
    habits: SAMPLE_HABITS.map((name, i) => ({ id: `sample-h${i + 1}`, name, startWeek: weekKey })),
    weeks: {
      [weekKey]: {
        weekStart: weekKey,
        weeklyFocus: "Friday's presentation",
        reward: "New hoodie",
        affirmation: "One step at a time.",
        tasks: DEMO_TASK_LISTS.map((list) => list.map(([title, completed]) => ({ id: newId(), title, completed }))),
        habitCompletion: structuredClone(DEMO_HABIT_COMPLETION),
      },
    },
  };
}
