import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { isDatabaseConfigured, query, queryOne } from "@/lib/db";

const COOKIE = "tl_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

export interface SessionUser {
  id: string;
  username: string;
  display_name: string | null;
}

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** Create a session row and set the httpOnly cookie. Only the token's hash is stored. */
export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  await query("delete from sessions where expires_at < now()");
  await query(
    "insert into sessions (token_hash, user_id, expires_at) values ($1, $2, now() + make_interval(secs => $3))",
    [hashToken(token), userId, MAX_AGE_SECONDS],
  );
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

/** The signed-in user for this request, or null. Cached per request. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(COOKIE)?.value; // also marks the route as dynamic
  if (!token || !isDatabaseConfigured()) return null;
  try {
    return await queryOne<SessionUser>(
      `select u.id, u.username, u.display_name
         from sessions s join users u on u.id = s.user_id
        where s.token_hash = $1 and s.expires_at > now()`,
      [hashToken(token)],
    );
  } catch (err) {
    console.error("getCurrentUser failed", err);
    return null;
  }
});

export async function destroySession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token && isDatabaseConfigured()) {
    await query("delete from sessions where token_hash = $1", [hashToken(token)]).catch(() => {});
  }
  store.delete(COOKIE);
}

export const SESSION_COOKIE = COOKIE;
