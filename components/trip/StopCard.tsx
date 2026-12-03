"use client";

import { useId } from "react";
import { Card } from "@/components/ui/Card";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { formatTime } from "@/lib/dates";
import { t } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import type { Stop } from "@/lib/types";
import { Checklist } from "./Checklist";
import { NewChecklistForm } from "./NewChecklistForm";
import { NotesEditor } from "./NotesEditor";
import { useTrip } from "./TripContext";

interface StopCardProps {
  stop: Stop;
  number: number;
  color: string;
  expanded: boolean;
  onToggle: () => void;
  highlighted: boolean;
  isFirst: boolean;
  isLast: boolean;
}

export function mapsUrl(stop: Pick<Stop, "place_name" | "address" | "place_id" | "lat" | "lng">) {
  const query = stop.lat != null && stop.lng != null ? `${stop.lat},${stop.lng}` : [stop.place_name, stop.address].filter(Boolean).join(", ");
  const params = new URLSearchParams({ api: "1", query });
  if (stop.place_id) params.set("query_place_id", stop.place_id);
  return `https://www.google.com/maps/search/?${params}`;
}

/** Timeline item: time, place, price and description; expands to notes and checklists. */
export function StopCard({ stop, number, color, expanded, onToggle, highlighted, isFirst, isLast }: StopCardProps) {
  const { capabilities, actions, checklists, items, pending } = useTrip();
  const detailsId = useId();
  const time = formatTime(stop.time);
  const stopLists = checklists.filter((c) => c.stop_id === stop.id);

  return (
    <li id={`stop-${stop.id}`} className="relative scroll-mt-40">
      <span
        className="absolute -left-6 top-4 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white ring-4 ring-slate-50"
        style={{ backgroundColor: color }}
        aria-hidden="true"
      >
        {number}
      </span>
      <Card padded={false} className={`overflow-hidden ${highlighted ? "stop-highlight border-accent-400" : ""}`}>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={detailsId}
          className="focus-ring w-full rounded-2xl p-4 text-left"
        >
          <div className="flex items-start gap-3">
            <div className="w-12 shrink-0 pt-0.5 text-sm font-semibold tabular-nums text-slate-900">
              {time ?? <span className="text-xs font-normal text-slate-400">{t.stop.noTime}</span>}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold leading-snug text-slate-900">{stop.place_name}</h3>
                {stop.price != null && (
                  <span className="shrink-0 rounded-full bg-accent-50 px-2 py-0.5 text-sm font-semibold text-accent-800">
                    {stop.price === 0 ? t.stop.free : formatMoney(stop.price, stop.currency)}
                  </span>
                )}
              </div>
              {stop.description && <p className={`mt-1 text-sm text-slate-600 ${expanded ? "" : "line-clamp-2"}`}>{stop.description}</p>}
              {!expanded && (stop.notes || stopLists.length > 0) && (
                <p className="mt-1.5 text-xs text-slate-400">
                  {[stop.notes ? t.stop.notes : null, stopLists.length ? `${t.stop.checklists} (${stopLists.length})` : null]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
            </div>
            <svg
              viewBox="0 0 20 20"
              className={`mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform ${expanded ? "rotate-180" : ""}`}
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M5.2 7.2a1 1 0 0 1 1.4 0L10 10.6l3.4-3.4a1 1 0 1 1 1.4 1.4l-4.1 4.1a1 1 0 0 1-1.4 0L5.2 8.6a1 1 0 0 1 0-1.4Z" />
            </svg>
          </div>
        </button>

        {expanded && (
          <div id={detailsId} className="space-y-5 border-t border-slate-100 px-4 pb-4 pt-3">
            <div className="text-sm">
              {stop.address && <p className="text-slate-600">{stop.address}</p>}
              <a
                href={mapsUrl(stop)}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring mt-1 inline-block rounded font-medium text-accent-700 hover:underline"
              >
                {t.stop.openInMaps} ↗
              </a>
            </div>

            <NotesEditor stop={stop} />

            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t.stop.checklists}</h4>
              {stopLists.map((list) => (
                <Checklist key={list.id} checklist={list} items={items.filter((i) => i.checklist_id === list.id)} compact />
              ))}
              {capabilities.canEdit && <NewChecklistForm stopId={stop.id} />}
            </div>

            {capabilities.canEdit && (
              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                <PrimaryButton size="sm" variant="secondary" onClick={() => actions.openStopForm({ stop })}>
                  {t.stop.edit}
                </PrimaryButton>
                <PrimaryButton size="sm" variant="ghost" disabled={isFirst || pending} onClick={() => actions.moveStop(stop.id, "up")}>
                  ↑ <span className="sr-only sm:not-sr-only">{t.stop.moveUp}</span>
                </PrimaryButton>
                <PrimaryButton size="sm" variant="ghost" disabled={isLast || pending} onClick={() => actions.moveStop(stop.id, "down")}>
                  ↓ <span className="sr-only sm:not-sr-only">{t.stop.moveDown}</span>
                </PrimaryButton>
                <PrimaryButton
                  size="sm"
                  variant="ghost"
                  className="ml-auto !text-red-600 hover:!bg-red-50"
                  onClick={() => {
                    if (window.confirm(t.stop.deleteConfirm)) actions.deleteStop(stop.id);
                  }}
                >
                  {t.stop.delete}
                </PrimaryButton>
              </div>
            )}
          </div>
        )}
      </Card>
    </li>
  );
}
