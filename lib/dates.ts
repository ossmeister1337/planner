import { locale } from "./i18n";

const DAY_MS = 86_400_000;

/** Parse a YYYY-MM-DD string as a UTC date (avoids timezone drift). */
export function parseISODate(value: string): Date {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function isISODate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return toISODate(parseISODate(value)) === value;
}

/** Every date from start to end, inclusive. */
export function eachDay(start: string, end: string): string[] {
  const days: string[] = [];
  const last = parseISODate(end).getTime();
  for (let t = parseISODate(start).getTime(); t <= last; t += DAY_MS) {
    days.push(toISODate(new Date(t)));
  }
  return days;
}

export function dayCount(start: string, end: string): number {
  return Math.round((parseISODate(end).getTime() - parseISODate(start).getTime()) / DAY_MS) + 1;
}

const longFmt = new Intl.DateTimeFormat(locale, {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});
const shortFmt = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" });
const fullFmt = new Intl.DateTimeFormat(locale, {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export const formatDayLong = (d: string) => longFmt.format(parseISODate(d));
export const formatDayShort = (d: string) => shortFmt.format(parseISODate(d));

export function formatRange(start: string, end: string): string {
  return start === end
    ? fullFmt.format(parseISODate(start))
    : `${shortFmt.format(parseISODate(start))} – ${fullFmt.format(parseISODate(end))}`;
}

/** "14:30:00" → "14:30" */
export function formatTime(time: string | null): string | null {
  return time ? time.slice(0, 5) : null;
}
