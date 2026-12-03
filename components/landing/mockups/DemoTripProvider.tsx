"use client";

import { useMemo, type ReactNode } from "react";
import { TripContext, type TripActions, type TripContextValue } from "@/components/trip/TripContext";
import { groupByDay } from "@/lib/days";
import type { TripBundle } from "@/lib/types";

const noop = async () => {};
const ok = async () => true;

/** Prefix every id so several mockups of the same trip can live on one page (unique DOM ids). */
function scopeBundle(bundle: TripBundle, scope: string): TripBundle {
  const p = (id: string) => `${scope}-${id}`;
  return {
    trip: bundle.trip,
    stops: bundle.stops.map((s) => ({ ...s, id: p(s.id) })),
    checklists: bundle.checklists.map((c) => ({ ...c, id: p(c.id), stop_id: c.stop_id ? p(c.stop_id) : null })),
    items: bundle.items.map((i) => ({ ...i, id: p(i.id), checklist_id: p(i.checklist_id) })),
  };
}

interface DemoTripProviderProps {
  bundle: TripBundle;
  /** Unique per mockup instance on the page. */
  scope: string;
  /** Only show these day indexes (0-based) in the timeline. */
  onlyDays?: number[];
  onShowInTimeline?: (stopId: string) => void;
  children: ReactNode;
}

/**
 * Feeds the real trip components (Timeline, StopCard, Checklist, CostsSummary …)
 * with the demo trip, read-only and without any server calls.
 */
export function DemoTripProvider({ bundle, scope, onlyDays, onShowInTimeline, children }: DemoTripProviderProps) {
  const scoped = useMemo(() => scopeBundle(bundle, scope), [bundle, scope]);
  const onlyKey = onlyDays?.join(",");

  const value = useMemo<TripContextValue>(() => {
    const all = groupByDay(scoped.trip.start_date, scoped.trip.end_date, scoped.stops);
    const keep = onlyKey ? onlyKey.split(",").map(Number) : null;
    const actions: TripActions = {
      saveStop: ok,
      deleteStop: noop,
      moveStop: noop,
      saveNotes: ok,
      createChecklist: ok,
      deleteChecklist: noop,
      addItem: ok,
      toggleItem: noop,
      deleteItem: noop,
      moveItem: noop,
      openStopForm: () => {},
      showInTimeline: (id) => onShowInTimeline?.(id),
    };
    return {
      trip: scoped.trip,
      access: { tripId: scoped.trip.id },
      capabilities: { canEdit: false, isOwner: false },
      stops: scoped.stops,
      days: keep ? all.filter((d) => keep.includes(d.index)) : all,
      checklists: scoped.checklists,
      items: scoped.items,
      pending: false,
      actions,
    };
  }, [scoped, onlyKey, onShowInTimeline]);

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}
