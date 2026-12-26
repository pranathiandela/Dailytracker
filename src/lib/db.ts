import { supabase } from "./supabase";
import type { Habit, Profile, TrackerData, WeekData } from "../types/tracker";

function check<T extends { error: { message: string } | null }>(res: T): T {
  if (res.error) throw new Error(res.error.message);
  return res;
}

const habitRow = (h: Habit, position: number) => ({ id: h.id, name: h.name, position, start_week: h.startWeek });
const weekRow = (w: WeekData) => ({
  week_start: w.weekStart,
  weekly_focus: w.weeklyFocus,
  reward: w.reward,
  affirmation: w.affirmation,
  tasks: w.tasks,
  habit_completion: w.habitCompletion,
});

export async function loadProfile(userId: string): Promise<Profile & { seeded: boolean }> {
  const { data } = check(await supabase.from("profiles").select("*").eq("id", userId).single());
  return { displayName: data.display_name, avatar: data.avatar, theme: data.theme, autoSave: data.auto_save, seeded: data.seeded };
}

export async function saveProfile(userId: string, patch: Partial<Profile>) {
  const row = { display_name: patch.displayName, avatar: patch.avatar, theme: patch.theme, auto_save: patch.autoSave };
  check(await supabase.from("profiles").update(JSON.parse(JSON.stringify(row))).eq("id", userId));
}

export async function loadData(userId: string): Promise<TrackerData> {
  const habits = check(await supabase.from("habits").select("*").eq("user_id", userId).order("position"));
  const weeks: TrackerData["weeks"] = {};
  const PAGE = 500;
  for (let from = 0; ; from += PAGE) {
    const { data } = check(
      await supabase.from("weeks").select("*").eq("user_id", userId).order("week_start").range(from, from + PAGE - 1)
    );
    for (const r of data ?? []) {
      weeks[r.week_start] = {
        weekStart: r.week_start,
        weeklyFocus: r.weekly_focus,
        reward: r.reward,
        affirmation: r.affirmation,
        tasks: r.tasks,
        habitCompletion: r.habit_completion,
      };
    }
    if ((data?.length ?? 0) < PAGE) break;
  }
  return { habits: (habits.data ?? []).map((h) => ({ id: h.id, name: h.name, startWeek: h.start_week })), weeks };
}

export async function saveChanges(userId: string, data: TrackerData, weekKeys: string[], habits: boolean, deleted: string[]) {
  if (habits && data.habits.length) {
    const rows = data.habits.map((h, i) => ({ user_id: userId, ...habitRow(h, i) }));
    check(await supabase.from("habits").upsert(rows, { onConflict: "user_id,id" }));
  }
  if (deleted.length) check(await supabase.from("habits").delete().eq("user_id", userId).in("id", deleted));
  const rows = weekKeys.filter((k) => data.weeks[k]).map((k) => ({ user_id: userId, ...weekRow(data.weeks[k]) }));
  if (rows.length) check(await supabase.from("weeks").upsert(rows, { onConflict: "user_id,week_start" }));
}

export async function replaceAll(data: TrackerData, onlyIfNew = false) {
  check(
    await supabase.rpc("replace_tracker_data", {
      p_habits: data.habits.map(habitRow),
      p_weeks: Object.values(data.weeks).map(weekRow),
      p_only_if_new: onlyIfNew,
    })
  );
}
