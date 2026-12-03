/**
 * Username-only accounts.
 *
 * Supabase Auth identifies users by email, so each username maps to an
 * internal address on a domain that never receives mail. Accounts are created
 * server-side with the email pre-confirmed (app/actions/auth.ts), so Supabase
 * never sends confirmation, magic-link or recovery emails.
 */
export const USERNAME_EMAIL_DOMAIN = "users.tripline.local";

export const USERNAME_PATTERN = /^[a-z0-9](?:[a-z0-9._-]{1,28}[a-z0-9])$/;
export const PASSWORD_MIN_LENGTH = 8;

export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase();
}

export function isValidUsername(value: string): boolean {
  return USERNAME_PATTERN.test(value) && !/[._-]{2}/.test(value);
}

export function usernameToEmail(username: string): string {
  return `${normalizeUsername(username)}@${USERNAME_EMAIL_DOMAIN}`;
}
