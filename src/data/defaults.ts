import type { ThemeName, ThemeTokens, WeekData } from "../types/tracker";

export const THEMES: Record<ThemeName, ThemeTokens> = {
  green: {
    label: "Green", header: "#7fb069", headerSoft: "#a9cf95", headerText: "#182913",
    page: "#f7faf5", surface: "#ffffff", highlight: "#e7f3e0", accent: "#5f9a49",
    accentSoft: "#cfe6c1", text: "#20281c", subtext: "#66755d", border: "#dbe9d2",
    track: "#e7f1e0", habit: "#3b6fb6",
  },
  pink: {
    label: "Pink", header: "#e8a4bb", headerSoft: "#f2c3d3", headerText: "#3a1522",
    page: "#fdf7f9", surface: "#ffffff", highlight: "#fbe9ef", accent: "#d9748f",
    accentSoft: "#f0c1cf", text: "#341620", subtext: "#916773", border: "#f2d7e0",
    track: "#fbe7ee", habit: "#5b6fc0",
  },
  black: {
    label: "Black", header: "#1a1a1a", headerSoft: "#333333", headerText: "#ffffff",
    page: "#f5f5f5", surface: "#ffffff", highlight: "#ececec", accent: "#1a1a1a",
    accentSoft: "#b6b6b6", text: "#1a1a1a", subtext: "#6b6b6b", border: "#e2e2e2",
    track: "#ececec", habit: "#d9822b",
  },
  blue: {
    label: "Blue", header: "#5b8fc7", headerSoft: "#8fb4dc", headerText: "#0f1f2e",
    page: "#f5f9fc", surface: "#ffffff", highlight: "#e5eff9", accent: "#3f74ad",
    accentSoft: "#bcd6ec", text: "#132433", subtext: "#5c7488", border: "#d7e6f2",
    track: "#e6f0f8", habit: "#d9822b",
  },
  sand: {
    label: "Sand", header: "#c9a774", headerSoft: "#dcc198", headerText: "#2c1f0f",
    page: "#faf7f2", surface: "#ffffff", highlight: "#f3e9d8", accent: "#a9814a",
    accentSoft: "#e3cda0", text: "#2c2210", subtext: "#8a7452", border: "#ecdfc7",
    track: "#f2e8d6", habit: "#2a78d6",
  },
  lavender: {
    label: "Lavender", header: "#a690d1", headerSoft: "#c4b3e2", headerText: "#241a37",
    page: "#f9f7fc", surface: "#ffffff", highlight: "#ece4f7", accent: "#7e5bb5",
    accentSoft: "#d3c1ea", text: "#271c38", subtext: "#7c6a92", border: "#e5daf2",
    track: "#ede4f7", habit: "#008f6b",
  },
};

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
