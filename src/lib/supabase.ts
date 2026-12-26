import { createClient, type Session } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export const isConfigured = Boolean(url && key && !url.includes("YOUR-PROJECT"));

// Read the address bar BEFORE the client consumes and clears it.
const hash = new URLSearchParams(window.location.hash.slice(1));
export const linkError = hash.get("error_description");

export const supabase = createClient(isConfigured ? url! : "http://localhost", isConfigured ? key! : "missing");

/** Subscribed at load time so the password-recovery event cannot be missed. */
export const authState: { session: Session | null; ready: boolean; recovery: boolean } = {
  session: null,
  ready: false,
  recovery: hash.get("type") === "recovery",
};
const listeners = new Set<() => void>();
export function subscribeAuth(fn: () => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}
supabase.auth.onAuthStateChange((event, session) => {
  if (event === "PASSWORD_RECOVERY") authState.recovery = true;
  if (event === "SIGNED_OUT") authState.recovery = false;
  authState.session = session;
  authState.ready = true;
  listeners.forEach((fn) => fn());
});
export function finishRecovery() {
  authState.recovery = false;
  listeners.forEach((fn) => fn());
}
