import "server-only";
import { AccessError } from "./access";
import { t } from "./i18n";
import type { ActionResult } from "./types";

export class ValidationError extends Error {}

/** Wrap a server action body so the client always gets a typed result. */
export async function run<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (err) {
    if (err instanceof AccessError) return { ok: false, error: t.errors[err.code] };
    if (err instanceof ValidationError) return { ok: false, error: err.message || t.errors.invalid };
    console.error(err);
    return { ok: false, error: t.common.error };
  }
}

export function str(value: unknown, max: number, { required = false } = {}): string | null {
  if (value == null || value === "") {
    if (required) throw new ValidationError(t.errors.invalid);
    return null;
  }
  if (typeof value !== "string") throw new ValidationError(t.errors.invalid);
  const trimmed = value.trim();
  if (required && !trimmed) throw new ValidationError(t.errors.invalid);
  return trimmed.slice(0, max) || null;
}

export function uuid(value: unknown): string {
  if (typeof value !== "string" || !/^[0-9a-f-]{36}$/i.test(value)) {
    throw new ValidationError(t.errors.invalid);
  }
  return value;
}
