"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Card } from "@/components/ui/Card";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { t } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/client";

type Mode = "signin" | "signup";

export function LoginForm({ next, initialMode, callbackError }: { next: string; initialMode: Mode; callbackError: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState<"password" | "magic" | null>(null);
  const [error, setError] = useState<string | null>(callbackError ? t.auth.callbackError : null);
  const [info, setInfo] = useState<string | null>(null);

  const redirectTo = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy("password");
    setError(null);
    setInfo(null);
    const supabase = createClient();
    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(t.auth.error);
        setBusy(null);
        return;
      }
      router.replace(next);
      router.refresh();
      return;
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: redirectTo(), data: { display_name: displayName.trim() || null } },
    });
    setBusy(null);
    if (error) return setError(error.message);
    if (data.session) {
      router.replace(next);
      router.refresh();
    } else {
      setInfo(t.auth.signUpSent);
    }
  }

  async function sendMagicLink() {
    if (!email) {
      setError(`${t.auth.email}: ${t.common.required.toLowerCase()}`);
      return;
    }
    setBusy("magic");
    setError(null);
    setInfo(null);
    const { error } = await createClient().auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo() } });
    setBusy(null);
    if (error) setError(error.message);
    else setInfo(t.auth.magicLinkSent);
  }

  return (
    <Card className="!p-6 sm:!p-8">
      <h1 className="text-2xl font-semibold">{mode === "signin" ? t.auth.title : t.auth.signUpTitle}</h1>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        {mode === "signup" && (
          <div>
            <label htmlFor="displayName" className="field-label">
              {t.auth.displayName} <span className="font-normal text-slate-400">({t.common.optional})</span>
            </label>
            <input id="displayName" className="field-input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} autoComplete="name" maxLength={80} />
          </div>
        )}
        <div>
          <label htmlFor="email" className="field-label">{t.auth.email}</label>
          <input id="email" type="email" required className="field-input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        <div>
          <label htmlFor="password" className="field-label">{t.auth.password}</label>
          <input
            id="password"
            type="password"
            required
            minLength={mode === "signup" ? 8 : undefined}
            className="field-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            aria-describedby={mode === "signup" ? "pw-hint" : undefined}
          />
          {mode === "signup" && <p id="pw-hint" className="mt-1 text-xs text-slate-500">{t.auth.passwordHint}</p>}
        </div>

        <div aria-live="polite">
          {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          {info && <p className="rounded-xl bg-accent-50 px-3 py-2 text-sm text-accent-800">{info}</p>}
        </div>

        <PrimaryButton type="submit" className="w-full" loading={busy === "password"} disabled={busy !== null}>
          {mode === "signin" ? t.auth.signIn : t.auth.signUp}
        </PrimaryButton>
      </form>

      {mode === "signin" && (
        <div className="mt-6 border-t border-slate-100 pt-6">
          <p className="mb-3 text-center text-sm text-slate-500">{t.auth.orMagic}</p>
          <PrimaryButton variant="secondary" className="w-full" onClick={sendMagicLink} loading={busy === "magic"} disabled={busy !== null}>
            {t.auth.magicLink}
          </PrimaryButton>
        </div>
      )}

      <p className="mt-6 text-center text-sm text-slate-600">
        {mode === "signin" ? t.auth.noAccount : t.auth.haveAccount}{" "}
        <button
          type="button"
          className="focus-ring rounded font-medium text-accent-700 hover:underline"
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setError(null);
            setInfo(null);
          }}
        >
          {mode === "signin" ? t.auth.switchToSignUp : t.auth.switchToSignIn}
        </button>
      </p>
    </Card>
  );
}
