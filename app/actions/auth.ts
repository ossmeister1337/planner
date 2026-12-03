"use server";

import { headers } from "next/headers";
import { burnPasswordCheck, hashPassword, verifyPassword } from "@/lib/auth/password";
import { clearFailures, isRateLimited, recordFailure } from "@/lib/auth/rate-limit";
import { createSession } from "@/lib/auth/session";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  isValidUsername,
  normalizeUsername,
} from "@/lib/auth/username";
import { isDatabaseConfigured, isUniqueViolation, queryOne } from "@/lib/db";
import { t } from "@/lib/i18n";
import type { ActionResult } from "@/lib/types";

function notConfigured(): ActionResult<true> {
  console.error("auth: DATABASE_URL is not set");
  return { ok: false, error: t.auth.notConfigured };
}

/** Create a username + password account and sign the user in. No email involved. */
export async function registerUser(rawUsername: string, password: string): Promise<ActionResult<true>> {
  const username = normalizeUsername(String(rawUsername ?? ""));
  if (!isValidUsername(username)) return { ok: false, error: t.auth.usernameInvalid };
  if (typeof password !== "string" || password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH) {
    return { ok: false, error: t.auth.passwordHint };
  }
  if (!isDatabaseConfigured()) return notConfigured();

  try {
    const user = await queryOne<{ id: string }>(
      "insert into users (username, password_hash, display_name) values ($1, $2, $1) returning id",
      [username, await hashPassword(password)],
    );
    await createSession(user!.id);
    return { ok: true, data: true };
  } catch (err) {
    if (isUniqueViolation(err)) return { ok: false, error: t.auth.usernameTaken };
    console.error("registerUser failed", err);
    return { ok: false, error: t.common.error };
  }
}

export async function loginUser(rawUsername: string, password: string): Promise<ActionResult<true>> {
  const username = normalizeUsername(String(rawUsername ?? ""));
  if (!username || typeof password !== "string" || password.length > PASSWORD_MAX_LENGTH) {
    return { ok: false, error: t.auth.error };
  }
  if (!isDatabaseConfigured()) return notConfigured();

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const keys = [`u:${username}`, `ip:${ip}`];
  if (keys.some(isRateLimited)) return { ok: false, error: t.auth.tooManyAttempts };

  try {
    const user = await queryOne<{ id: string; password_hash: string }>(
      "select id, password_hash from users where lower(username) = $1",
      [username],
    );
    const valid = user ? await verifyPassword(password, user.password_hash) : (await burnPasswordCheck(password), false);
    if (!user || !valid) {
      keys.forEach(recordFailure);
      return { ok: false, error: t.auth.error };
    }
    clearFailures(`u:${username}`);
    await createSession(user.id);
    return { ok: true, data: true };
  } catch (err) {
    console.error("loginUser failed", err);
    return { ok: false, error: t.common.error };
  }
}
