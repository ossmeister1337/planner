import { formatDayLong } from "@/lib/dates";
import { dayColor } from "@/lib/days";
import { t } from "@/lib/i18n";

/** Sticky day label with date and that day's total. */
export function DayHeader({ id, index, date, total }: { id: string; index: number; date: string; total: string }) {
  return (
    <div className="sticky top-[calc(var(--nav-h)+var(--tabs-h))] z-20 -mx-4 bg-slate-50/95 px-4 py-2 backdrop-blur sm:mx-0 sm:px-0">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-white px-4 py-2.5 shadow-soft">
        <h2 id={id} className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex h-7 shrink-0 items-center rounded-full px-2.5 text-xs font-semibold text-white"
            style={{ backgroundColor: dayColor(index) }}
          >
            {t.day.label(index + 1)}
          </span>
          <span className="truncate text-sm font-medium capitalize text-slate-800">{formatDayLong(date)}</span>
        </h2>
        <p className="shrink-0 text-sm font-semibold text-slate-900">
          <span className="sr-only">{t.day.total}: </span>
          {total}
        </p>
      </div>
    </div>
  );
}
