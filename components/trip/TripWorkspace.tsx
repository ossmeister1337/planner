"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import * as checklistActions from "@/app/actions/checklists";
import * as stopActions from "@/app/actions/stops";
import { deleteTrip } from "@/app/actions/trips";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { dayCount, formatRange } from "@/lib/dates";
import { groupByDay } from "@/lib/days";
import { t } from "@/lib/i18n";
import { formatTotals, sumByCurrency } from "@/lib/money";
import type {
  AccessContext,
  ActionResult,
  Capabilities,
  ChecklistBundle,
  Stop,
  TripBundle,
} from "@/lib/types";
import { ChecklistsPanel } from "./ChecklistsPanel";
import { CostsSummary } from "./CostsSummary";
import { MapView } from "./MapView";
import { MapsProvider } from "./MapsProvider";
import { ShareDialog } from "./ShareDialog";
import { StopForm } from "./StopForm";
import { Timeline } from "./Timeline";
import { TripContext, type TripActions, type TripContextValue } from "./TripContext";

type Tab = "timeline" | "map" | "checklists" | "costs";
const TABS: { id: Tab; label: string }[] = [
  { id: "timeline", label: t.tabs.timeline },
  { id: "map", label: t.tabs.map },
  { id: "checklists", label: t.tabs.checklists },
  { id: "costs", label: t.tabs.costs },
];

interface TripWorkspaceProps {
  initial: TripBundle;
  access: AccessContext;
  capabilities: Capabilities;
  banner?: ReactNode;
}

/** The trip page shell: header, tabs and shared state for all trip views. */
export function TripWorkspace({ initial, access, capabilities, banner }: TripWorkspaceProps) {
  const { trip } = initial;
  const [stops, setStops] = useState(initial.stops);
  const [lists, setLists] = useState<ChecklistBundle>({ checklists: initial.checklists, items: initial.items });
  const [tab, setTab] = useState<Tab>("timeline");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [form, setForm] = useState<{ date?: string; stop?: Stop } | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ timeline: null, map: null, checklists: null, costs: null });

  const days = useMemo(() => groupByDay(trip.start_date, trip.end_date, stops), [trip, stops]);

  const apply = useCallback(async <T,>(promise: Promise<ActionResult<T>>, set: (data: T) => void) => {
    setPending(true);
    try {
      const result = await promise;
      if (result.ok) {
        set(result.data);
        setError(null);
        return true;
      }
      setError(result.error);
      return false;
    } catch {
      setError(t.common.error);
      return false;
    } finally {
      setPending(false);
    }
  }, []);

  const actions = useMemo<TripActions>(
    () => ({
      saveStop: (input, stopId) =>
        apply(stopId ? stopActions.updateStop(access, stopId, input) : stopActions.createStop(access, input), setStops),
      deleteStop: async (id) => {
        await apply(stopActions.deleteStop(access, id), setStops);
      },
      moveStop: async (id, dir) => {
        await apply(stopActions.moveStop(access, id, dir), setStops);
      },
      saveNotes: (id, notes) => apply(stopActions.updateStopNotes(access, id, notes), setStops),
      createChecklist: (title, stopId) => apply(checklistActions.createChecklist(access, title, stopId), setLists),
      deleteChecklist: async (id) => {
        await apply(checklistActions.deleteChecklist(access, id), setLists);
      },
      addItem: (listId, text) => apply(checklistActions.addChecklistItem(access, listId, text), setLists),
      toggleItem: async (itemId, isDone) => {
        // Optimistic: tick immediately, reconcile with the server response.
        setLists((l) => ({ ...l, items: l.items.map((i) => (i.id === itemId ? { ...i, is_done: isDone } : i)) }));
        const ok = await apply(checklistActions.toggleChecklistItem(access, itemId, isDone), setLists);
        if (!ok) {
          setLists((l) => ({ ...l, items: l.items.map((i) => (i.id === itemId ? { ...i, is_done: !isDone } : i)) }));
        }
      },
      deleteItem: async (id) => {
        await apply(checklistActions.deleteChecklistItem(access, id), setLists);
      },
      moveItem: async (id, dir) => {
        await apply(checklistActions.moveChecklistItem(access, id, dir), setLists);
      },
      openStopForm: (opts) => setForm(opts),
      showInTimeline: (stopId) => {
        setTab("timeline");
        setExpanded((s) => new Set(s).add(stopId));
        setHighlightId(stopId);
      },
    }),
    [access, apply],
  );

  // Scroll to and briefly highlight a stop after "Open in timeline".
  useEffect(() => {
    if (!highlightId) return;
    const frame = requestAnimationFrame(() => {
      const el = document.getElementById(`stop-${highlightId}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.querySelector<HTMLButtonElement>("button[aria-expanded]")?.focus({ preventScroll: true });
    });
    const timer = window.setTimeout(() => setHighlightId(null), 2600);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [highlightId]);

  const toggleExpanded = useCallback((id: string) => {
    setExpanded((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  function onTabKey(e: KeyboardEvent<HTMLDivElement>) {
    const i = TABS.findIndex((x) => x.id === tab);
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % TABS.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    if (next === -1) return;
    e.preventDefault();
    setTab(TABS[next].id);
    tabRefs.current[TABS[next].id]?.focus();
  }

  const value: TripContextValue = {
    trip,
    access,
    capabilities,
    stops,
    days,
    checklists: lists.checklists,
    items: lists.items,
    pending,
    actions,
  };

  const total = formatTotals(sumByCurrency(stops), trip.currency);

  return (
    <TripContext.Provider value={value}>
      <MapsProvider>
        <div className="mx-auto max-w-6xl px-4 pt-5">
          {banner && <div className="mb-4">{banner}</div>}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{trip.name}</h1>
              <p className="mt-1 text-sm text-slate-600">
                {trip.destination && <>{trip.destination} · </>}
                {formatRange(trip.start_date, trip.end_date)} · {t.trips.days(dayCount(trip.start_date, trip.end_date))}
                {" · "}
                <span className="font-semibold text-slate-900">
                  {t.trips.total} {total}
                </span>
              </p>
            </div>
            <div className="flex gap-2">
              {capabilities.canEdit && (
                <PrimaryButton className="hidden sm:inline-flex" onClick={() => setForm({})}>
                  + {t.stop.add}
                </PrimaryButton>
              )}
              {capabilities.isOwner && (
                <PrimaryButton variant="secondary" onClick={() => setShareOpen(true)}>
                  {t.share.button}
                </PrimaryButton>
              )}
            </div>
          </div>
        </div>

        <div className="sticky top-[var(--nav-h)] z-30 mt-4 h-[var(--tabs-h)] border-b border-slate-200 bg-slate-50/95 backdrop-blur">
          <div role="tablist" aria-label={t.tabs.label} onKeyDown={onTabKey} className="mx-auto flex h-full max-w-6xl gap-1 overflow-x-auto px-4">
            {TABS.map((x) => (
              <button
                key={x.id}
                ref={(el) => {
                  tabRefs.current[x.id] = el;
                }}
                id={`tab-${x.id}`}
                role="tab"
                type="button"
                aria-selected={tab === x.id}
                aria-controls={`panel-${x.id}`}
                tabIndex={tab === x.id ? 0 : -1}
                onClick={() => setTab(x.id)}
                className={`focus-ring relative shrink-0 rounded-t-lg px-3 text-sm font-medium ${
                  tab === x.id ? "text-accent-700" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {x.label}
                {tab === x.id && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-accent-600" aria-hidden="true" />}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mx-auto mt-4 max-w-6xl px-4">
            <div role="alert" className="flex items-center justify-between gap-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
              <span>{error}</span>
              <button type="button" className="focus-ring rounded font-medium underline" onClick={() => setError(null)}>
                {t.common.dismiss}
              </button>
            </div>
          </div>
        )}

        <div
          id={`panel-${tab}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab}`}
          className="mx-auto max-w-6xl px-4 pb-28 pt-4"
        >
          {tab === "timeline" && (
            <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8">
              <Timeline expanded={expanded} onToggle={toggleExpanded} highlightId={highlightId} />
              {/* Desktop: map beside the timeline */}
              <aside className="hidden lg:block" aria-label={t.tabs.map}>
                <div className="sticky top-[calc(var(--nav-h)+var(--tabs-h)+1rem)]">
                  <MapView className="h-[calc(100dvh-var(--nav-h)-var(--tabs-h)-6rem)]" />
                </div>
              </aside>
            </div>
          )}
          {tab === "map" && <MapView className="h-[calc(100dvh-var(--nav-h)-var(--tabs-h)-7rem)] min-h-[360px]" />}
          {tab === "checklists" && <ChecklistsPanel />}
          {tab === "costs" && <CostsSummary />}

          {capabilities.isOwner && tab === "costs" && (
            <div className="mx-auto mt-10 max-w-2xl border-t border-slate-200 pt-6">
              <form
                action={async () => {
                  if (!window.confirm(t.trips.deleteConfirm)) return;
                  const r = await deleteTrip(trip.id);
                  if (r && !r.ok) setError(r.error);
                }}
              >
                <PrimaryButton type="submit" variant="danger" size="sm">
                  {t.trips.delete}
                </PrimaryButton>
              </form>
            </div>
          )}
        </div>

        {/* Mobile floating "Add stop" */}
        {capabilities.canEdit && tab === "timeline" && (
          <PrimaryButton
            onClick={() => setForm({})}
            className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-30 !rounded-full !px-5 !py-3.5 shadow-lg sm:hidden"
          >
            + {t.stop.add}
          </PrimaryButton>
        )}

        {capabilities.canEdit && (
          <StopForm open={form !== null} onClose={() => setForm(null)} stop={form?.stop} defaultDate={form?.date} />
        )}
        {capabilities.isOwner && <ShareDialog tripId={trip.id} open={shareOpen} onClose={() => setShareOpen(false)} />}
      </MapsProvider>
    </TripContext.Provider>
  );
}
