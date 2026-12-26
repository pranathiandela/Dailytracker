import { useEffect, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { CalendarDays } from "lucide-react";
import { authState, finishRecovery, isConfigured, linkError, subscribeAuth, supabase } from "../lib/supabase";

type Mode = "signin" | "signup" | "forgot";

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <p className="flex items-center gap-2 text-sm font-semibold" style={{ color: "#5f9a49" }}>
          <CalendarDays size={16} /> Daily &amp; Weekly Tracker
        </p>
        <h1 className="text-xl font-bold mt-2 mb-3">{title}</h1>
        {children}
      </div>
    </div>
  );
}

function Input({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-xs font-semibold mb-3 text-gray-600">
      {label}
      <input {...props} className="auth-input" />
    </label>
  );
}

function AuthForms() {
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(linkError ? `${linkError}. Request a new link with "Forgot password?".` : "");
  const [info, setInfo] = useState("");

  const switchTo = (m: Mode) => {
    setMode(m);
    setError("");
    setInfo("");
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setInfo("");
    const redirect = window.location.origin;
    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
    } else if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: name.trim() }, emailRedirectTo: redirect },
      });
      if (error) setError(error.message);
      else if (!data.session) setInfo("Check your email and click the confirmation link, then sign in.");
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: redirect });
      if (error) setError(error.message);
      else setInfo("If an account exists for that email, a password reset link is on its way.");
    }
    setBusy(false);
  }

  const title = { signin: "Sign in", signup: "Create your account", forgot: "Forgot password" }[mode];
  return (
    <Card title={title}>
      <form onSubmit={submit}>
        {mode === "signup" && <Input label="Your name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required />}
        <Input label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        {mode !== "forgot" && (
          <Input
            label="Password"
            type="password"
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            minLength={mode === "signup" ? 8 : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        )}
        {error && <p role="alert" className="text-xs mb-3 text-red-700">{error}</p>}
        {info && <p role="status" className="text-xs mb-3 text-green-800">{info}</p>}
        <button className="auth-button" disabled={busy}>
          {busy ? "Please wait…" : { signin: "Sign in", signup: "Sign up", forgot: "Send reset link" }[mode]}
        </button>
      </form>
      <div className="flex justify-between gap-2 mt-4 text-xs">
        {mode === "signin" ? (
          <>
            <button className="link" onClick={() => switchTo("forgot")}>Forgot password?</button>
            <button className="link" onClick={() => switchTo("signup")}>Create account</button>
          </>
        ) : (
          <button className="link" onClick={() => switchTo("signin")}>Back to sign in</button>
        )}
      </div>
    </Card>
  );
}

function NewPassword() {
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password !== again) return setError("The two passwords don't match.");
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return setError(error.message);
    window.history.replaceState(null, "", window.location.pathname);
    finishRecovery();
  }

  return (
    <Card title="Choose a new password">
      <form onSubmit={submit}>
        <Input label="New password" type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required />
        <Input label="Repeat new password" type="password" minLength={8} value={again} onChange={(e) => setAgain(e.target.value)} required />
        {error && <p role="alert" className="text-xs mb-3 text-red-700">{error}</p>}
        <button className="auth-button">Save new password</button>
      </form>
    </Card>
  );
}

export function AuthGate({ children }: { children: (user: { id: string; email: string }) => ReactNode }) {
  const snapshot = useSyncExternalStore(subscribeAuth, () =>
    JSON.stringify([authState.ready, authState.recovery, authState.session?.user.id, authState.session?.user.email])
  );
  const [ready, recovery, id, email] = JSON.parse(snapshot);
  useEffect(() => {
    if (!isConfigured) console.warn("Missing .env values, see README.md");
  }, []);

  if (!isConfigured)
    return (
      <Card title="Database not connected yet">
        <p className="text-sm">
          Copy <code>.env.example</code> to <code>.env</code>, add your Supabase URL and publishable key, then restart the app.
          The steps are in <code>README.md</code>.
        </p>
      </Card>
    );
  if (!ready) return <p className="p-6 text-sm">Loading…</p>;
  if (recovery && id) return <NewPassword />;
  if (!id) return <AuthForms />;
  return <>{children({ id, email })}</>;
}
