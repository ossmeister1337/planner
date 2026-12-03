"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { loginUser, registerUser } from "@/app/actions/auth";
import { Card } from "@/components/ui/Card";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, isValidUsername, normalizeUsername } from "@/lib/auth/username";
import { t } from "@/lib/i18n";

type Mode = "signin" | "signup";

export function LoginForm({ next, initialMode }: { next: string; initialMode: Mode }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const name = normalizeUsername(username);
    if (mode === "signup") {
      if (!isValidUsername(name)) return setError(t.auth.usernameInvalid);
      if (password.length < PASSWORD_MIN_LENGTH) return setError(t.auth.passwordHint);
    }

    setBusy(true);
    let navigating = false;
    try {
      const result = mode === "signup" ? await registerUser(name, password) : await loginUser(name, password);
      if (!result.ok) return setError(result.error);
      navigating = true; // keep the spinner while the next page loads
      router.replace(next);
      router.refresh();
    } catch (err) {
      console.error(err);
      setError(t.common.error);
    } finally {
      if (!navigating) setBusy(false);
    }
  }

  return (
    <Card className="!p-6 sm:!p-8">
      <h1 className="text-2xl font-semibold">{mode === "signin" ? t.auth.title : t.auth.signUpTitle}</h1>

      <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="username" className="field-label">{t.auth.username}</label>
          <input
            id="username"
            required
            className="field-input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={30}
            aria-describedby={mode === "signup" ? "username-hint" : undefined}
          />
          {mode === "signup" && <p id="username-hint" className="mt-1 text-xs text-slate-500">{t.auth.usernameHint}</p>}
        </div>
        <div>
          <label htmlFor="password" className="field-label">{t.auth.password}</label>
          <input
            id="password"
            type="password"
            required
            className="field-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            maxLength={PASSWORD_MAX_LENGTH}
            aria-describedby={mode === "signup" ? "pw-hint" : undefined}
          />
          {mode === "signup" && <p id="pw-hint" className="mt-1 text-xs text-slate-500">{t.auth.passwordHint}</p>}
        </div>

        {mode === "signup" && <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">{t.auth.noRecovery}</p>}

        <div aria-live="polite">
          {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        </div>

        <PrimaryButton type="submit" className="w-full" loading={busy}>
          {mode === "signin" ? t.auth.signIn : t.auth.signUp}
        </PrimaryButton>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        {mode === "signin" ? t.auth.noAccount : t.auth.haveAccount}{" "}
        <button
          type="button"
          className="focus-ring rounded font-medium text-accent-700 hover:underline"
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setError(null);
          }}
        >
          {mode === "signin" ? t.auth.switchToSignUp : t.auth.switchToSignIn}
        </button>
      </p>
    </Card>
  );
}
