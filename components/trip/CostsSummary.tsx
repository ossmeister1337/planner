"use client";

import { Card } from "@/components/ui/Card";
import { formatDayLong } from "@/lib/dates";
import { dayColor } from "@/lib/days";
import { t } from "@/lib/i18n";
import { formatTotals, sumByCurrency } from "@/lib/money";
import { useTrip } from "./TripContext";

/** Trip total plus per-day breakdown. Recomputed from stops on every change. */
export function CostsSummary() {
  const { stops, days, trip } = useTrip();
  const tripTotals = sumByCurrency(stops);
  const priced = stops.filter((s) => s.price != null).length;
  const max = Math.max(1, ...days.map((d) => sumByCurrency(d.stops)[trip.currency] ?? 0));

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Card as="section" aria-labelledby="costs-total">
        <h2 id="costs-total" className="text-sm font-medium text-slate-500">{t.costs.tripTotal}</h2>
        <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{formatTotals(tripTotals, trip.currency)}</p>
        <p className="mt-1 text-sm text-slate-500">{t.costs.stopsPriced(priced, stops.length)}</p>
      </Card>

      <Card as="section" aria-labelledby="costs-days">
        <h2 id="costs-days" className="font-semibold">{t.costs.perDay}</h2>
        {priced === 0 && <p className="mt-2 text-sm text-slate-500">{t.costs.noCosts}</p>}
        <ul className="mt-3 divide-y divide-slate-100">
          {days.map((day) => {
            const totals = sumByCurrency(day.stops);
            const main = totals[trip.currency] ?? 0;
            return (
              <li key={day.date} className="py-3">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate">
                    <span className="font-medium">{t.day.label(day.index + 1)}</span>
                    <span className="capitalize text-slate-500"> · {formatDayLong(day.date)}</span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">{formatTotals(totals, trip.currency)}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(main / max) * 100}%`, backgroundColor: dayColor(day.index) }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
