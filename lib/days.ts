import type { Stop } from "./types";
import { eachDay } from "./dates";

/** Day colours for map pins and timeline accents (cycled). */
export const DAY_COLORS = [
  "#0ea592", "#6366f1", "#f59e0b", "#ec4899", "#0ea5e9", "#84cc16", "#ef4444", "#8b5cf6",
];

export const dayColor = (index: number) => DAY_COLORS[index % DAY_COLORS.length];

export function sortStops(stops: Stop[]): Stop[] {
  return [...stops].sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      a.sort_order - b.sort_order ||
      (a.time ?? "99").localeCompare(b.time ?? "99") ||
      a.created_at.localeCompare(b.created_at),
  );
}

export interface DayGroup {
  date: string;
  index: number; // 0-based day number
  stops: Stop[];
}

/** One group per trip date (including empty days), stops in display order. */
export function groupByDay(start: string, end: string, stops: Stop[]): DayGroup[] {
  const sorted = sortStops(stops);
  return eachDay(start, end).map((date, index) => ({
    date,
    index,
    stops: sorted.filter((s) => s.date === date),
  }));
}
