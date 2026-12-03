"use client";

import { dayColor } from "@/lib/days";
import { t } from "@/lib/i18n";
import { formatTotals, sumByCurrency } from "@/lib/money";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { DayHeader } from "./DayHeader";
import { StopCard } from "./StopCard";
import { useTrip } from "./TripContext";

interface TimelineProps {
  expanded: Set<string>;
  onToggle: (stopId: string) => void;
  highlightId: string | null;
  /** Prefix for heading ids when several timelines share a page. */
  idPrefix?: string;
}

/** Vertical timeline grouped by day. */
export function Timeline({ expanded, onToggle, highlightId, idPrefix = "" }: TimelineProps) {
  const { days, trip, capabilities, actions } = useTrip();

  return (
    <div className="space-y-6">
      {days.map((day) => {
        const headingId = `${idPrefix}day-${day.date}`;
        return (
          <section key={day.date} aria-labelledby={headingId}>
            <DayHeader
              id={headingId}
              index={day.index}
              date={day.date}
              total={formatTotals(sumByCurrency(day.stops), trip.currency)}
            />
            <ol className="relative mt-2 space-y-3 pl-6">
              <span
                className="absolute bottom-2 left-[11px] top-2 w-0.5 rounded-full"
                style={{ backgroundColor: `${dayColor(day.index)}33` }}
                aria-hidden="true"
              />
              {day.stops.map((stop, i) => (
                <StopCard
                  key={stop.id}
                  stop={stop}
                  number={i + 1}
                  color={dayColor(day.index)}
                  expanded={expanded.has(stop.id)}
                  onToggle={() => onToggle(stop.id)}
                  highlighted={highlightId === stop.id}
                  isFirst={i === 0}
                  isLast={i === day.stops.length - 1}
                />
              ))}
              {day.stops.length === 0 && (
                <li className="rounded-2xl border border-dashed border-slate-300 px-4 py-5 text-sm text-slate-500">
                  {t.day.empty}
                </li>
              )}
            </ol>
            {capabilities.canEdit && (
              <div className="mt-2 pl-6">
                <PrimaryButton
                  variant="ghost"
                  size="sm"
                  onClick={() => actions.openStopForm({ date: day.date })}
                  aria-label={`${t.stop.addToDay}: ${t.day.label(day.index + 1)}`}
                >
                  + {t.stop.add}
                </PrimaryButton>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
