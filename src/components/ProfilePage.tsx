import { useState, type FormEvent } from "react";
import { useTracker } from "../context/TrackerContext";
import { supabase } from "../lib/supabase";
import { isActiveWeek } from "../utils/calculations";
import type { ThemeTokens } from "../types/tracker";

const AVATARS = ["🙂", "😎", "🦊", "🐼", "🌸", "🚀", "🌙", "🔥"];

export function ProfilePage({ theme, showToast }: { theme: ThemeTokens; showToast: (m: string) => void }) {
  const { profile, email, weeks, habits, updateProfile, saveNow, hasUnsaved } = useTracker();
  const [name, setName] = useState(profile!.displayName);
  const [password, setPassword] = useState("");
  const card = { background: theme.surface, border: `1px solid ${theme.border}` };
  const button = { background: theme.accent, color: "#fff" };

  async function update(patch: Parameters<typeof updateProfile>[0]) {
    try {
      await updateProfile(patch);
      showToast("Profile saved ✓");
    } catch {
      showToast("Couldn't save your profile");
    }
  }

  async function changePassword(e: FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password });
    showToast(error ? error.message : "Password changed ✓");
    if (!error) setPassword("");
  }

  async function signOut() {
    await saveNow();
    if (hasUnsaved() && !window.confirm("Some changes could not be saved. Sign out and lose them?")) return;
    await supabase.auth.signOut({ scope: "local" });
  }

  return (
    <div style={{ maxWidth: 520 }}>
      <div className="rounded-lg p-4 mb-3" style={card}>
        <div className="flex items-center gap-3 mb-3">
          <span style={{ fontSize: 40 }}>{profile!.avatar}</span>
          <div>
            <p className="font-semibold">{profile!.displayName || "No name yet"}</p>
            <p className="text-xs" style={{ color: theme.subtext }}>{email}</p>
            <p className="text-xs" style={{ color: theme.subtext }}>
              {Object.values(weeks).filter(isActiveWeek).length} active week(s) · {habits.length} habit(s)
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1 mb-3">
          {AVATARS.map((a) => (
            <button
              key={a}
              onClick={() => update({ avatar: a })}
              aria-label={`Avatar ${a}`}
              className="rounded-md text-xl"
              style={{ width: 36, height: 36, border: `2px solid ${profile!.avatar === a ? theme.accent : "transparent"}` }}
            >
              {a}
            </button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); void update({ displayName: name.trim() }); }} className="flex gap-2">
          <input aria-label="Display name" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} className="auth-input" />
          <button className="px-3 rounded-md text-sm font-medium whitespace-nowrap" style={button}>Save name</button>
        </form>
      </div>

      <form onSubmit={changePassword} className="rounded-lg p-4 mb-3" style={card}>
        <p className="text-sm font-semibold mb-1">Change password</p>
        <div className="flex gap-2">
          <input
            aria-label="New password"
            type="password"
            placeholder="New password (8+ characters)"
            minLength={8}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="auth-input"
          />
          <button className="px-3 rounded-md text-sm font-medium" style={button}>Change</button>
        </div>
      </form>

      <button onClick={signOut} className="px-4 py-2 rounded-md text-sm font-medium" style={card}>Sign out</button>
    </div>
  );
}
