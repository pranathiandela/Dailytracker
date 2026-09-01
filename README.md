# Daily & Weekly Habit Tracker

A fully functional, responsive daily/weekly habit + task tracker built with
React, TypeScript, and Vite. Data is saved automatically to your browser's
`localStorage`, so it survives page refreshes and browser restarts.

## Features

- Seven daily task cards (Monday–Sunday) with add/edit/delete/complete tasks
- Habit tracker with per-day checkboxes and progress bars
- Weekly bar chart + overall progress donut (Recharts)
- Weekly focus, reward, and affirmation fields
- Week navigation (Previous / Today / Next), each week's data kept separately
- 6 themes: Green, Pink, Black, Blue, Sand, Lavender
- Export / Import your data as JSON, Reset to defaults
- Print-friendly week view
- Responsive layout: desktop grid, mobile horizontal-scroll day cards

## Getting started

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

To build a production bundle:

```bash
npm run build
npm run preview
```

## Where your data lives

Everything is stored under the `daily-tracker-data` key in your browser's
`localStorage`, scoped to whatever URL you're running the app on
(`localhost:5173` in dev, or wherever you deploy it). Clearing your browser's
site data for that URL will remove it — use **Settings → Export data** first
if you want a backup, and **Settings → Import data** to restore it (or move
it to another browser/device).

## Project structure

```
src/
  components/     UI components (Header, DayCard, HabitTracker, modals, ...)
  context/        TrackerContext — global state + all actions
  data/           Default demo data and theme definitions
  hooks/          useLocalStorage, useWeek
  types/          Shared TypeScript types
  utils/          calculations.ts, dates.ts, storage.ts
```

## Notes

- The storage layer (`src/utils/storage.ts`) is a small abstraction around
  `localStorage`. If you want to move to a backend (e.g. Supabase) later,
  this is the only file that needs to change — everything else calls
  `loadTrackerData()` / `saveTrackerData()` without knowing how they work.
- Corrupted or missing `localStorage` data is handled gracefully — the app
  falls back to fresh demo data instead of crashing.
