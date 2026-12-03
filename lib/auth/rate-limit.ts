import "server-only";

/**
 * Small in-memory limiter for login attempts (per app instance).
 * Good enough for one Railway instance; move to Postgres/Redis when scaling out.
 */
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 10;
const failures = new Map<string, { count: number; resetAt: number }>();

export function isRateLimited(key: string): boolean {
  const entry = failures.get(key);
  if (!entry) return false;
  if (entry.resetAt < Date.now()) {
    failures.delete(key);
    return false;
  }
  return entry.count >= MAX_FAILURES;
}

export function recordFailure(key: string) {
  const now = Date.now();
  const entry = failures.get(key);
  if (!entry || entry.resetAt < now) failures.set(key, { count: 1, resetAt: now + WINDOW_MS });
  else entry.count += 1;
  if (failures.size > 10_000) {
    for (const [k, v] of failures) if (v.resetAt < now) failures.delete(k);
  }
}

export function clearFailures(key: string) {
  failures.delete(key);
}
