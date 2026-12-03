"use server";

import {
  PASSWORD_MIN_LENGTH,
  isValidUsername,
  normalizeUsername,
  usernameToEmail,
} from "@/lib/auth/username";
import { t } from "@/lib/i18n";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ActionResult } from "@/lib/types";

/**
 * Create a username + password account. Uses the admin API with
 * `email_confirm: true`, so no email is ever sent. The browser signs in
 * afterwards with the same credentials (keeps Supabase's per-IP rate limits
 * on the visitor rather than on the server).
 */
export async function registerUser(rawUsername: string, password: string): Promise<ActionResult<true>> {
  const username = normalizeUsername(String(rawUsername ?? ""));
  if (!isValidUsername(username)) return { ok: false, error: t.auth.usernameInvalid };
  if (typeof password !== "string" || password.length < PASSWORD_MIN_LENGTH || password.length > 72) {
    return { ok: false, error: t.auth.passwordHint };
  }

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.createUser({
    email: usernameToEmail(username),
    password,
    email_confirm: true,
    user_metadata: { username, display_name: username },
  });
  if (error) {
    if (error.code === "email_exists" || error.status === 422 || /already/i.test(error.message)) {
      return { ok: false, error: t.auth.usernameTaken };
    }
    console.error(error);
    return { ok: false, error: t.common.error };
  }
  return { ok: true, data: true };
}
