"use client";

import { AnimatePresence, animate, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Checklist } from "@/components/trip/Checklist";
import { CostsSummary } from "@/components/trip/CostsSummary";
import { DayHeader } from "@/components/trip/DayHeader";
import { StopCard } from "@/components/trip/StopCard";
import { Timeline } from "@/components/trip/Timeline";
import { useTrip } from "@/components/trip/TripContext";
import { Logo } from "@/components/ui/Logo";
import { dayCount, formatRange } from "@/lib/dates";
import { dayColor } from "@/lib/days";
import { t } from "@/lib/i18n";
import { formatMoney, formatTotals, sumByCurrency } from "@/lib/money";
import { EASE_OUT, HERO } from "@/lib/motion";
import type { TripBundle } from "@/lib/types";
import { DemoTripProvider } from "./DemoTripProvider";
import { MapMock } from "./MapMock";

type Tab = "timeline" | "map" | "checklists" | "costs";
const TABS: { id: Tab; label: string }[] = [
  { id: "timeline", label: t.tabs.timeline },
  { id: "map", label: t.tabs.map },
  { id: "checklists", label: t.tabs.checklists },
  { id: "costs", label: t.tabs.costs },
];
const EMPTY = new Set<string>();
const noop = () => {};

/* ---------- App chrome (mirrors TripWorkspace header + tabs) ---------- */

function TripHeader({ compact = false }: { compact?: boolean }) {
  const { trip, stops } = useTrip();
  const total = formatTotals(sumByCurrency(stops), trip.currency);
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className={`font-semibold tracking-tight ${compact ? "text-xl" : "text-3xl"}`}>{trip.name}</p>
        <p className="mt-1 text-sm text-slate-600">
          {!compact && <>{trip.destination} · </>}
          {formatRange(trip.start_date, trip.end_date)} · {t.trips.days(dayCount(trip.start_date, trip.end_date))}
          {!compact && (
            <>
              {" · "}
              <span className="font-semibold text-slate-900">
                {t.trips.total} {total}
              </span>
            </>
          )}
        </p>
      </div>
      {!compact && (
        <div className="flex shrink-0 gap-2">
          <span className="rounded-xl bg-accent-600 px-4 py-2.5 text-sm font-medium text-white">+ {t.stop.add}</span>
          <span className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800">{t.share.button}</span>
        </div>
      )}
    </div>
  );
}

function Tabs({ active, padX = "px-6" }: { active: Tab; padX?: string }) {
  return (
    <div className={`flex h-12 shrink-0 gap-1 border-b border-slate-200 bg-slate-50 ${padX}`}>
      {TABS.map((x) => (
        <span
          key={x.id}
          className={`relative flex items-center px-3 text-sm font-medium ${x.id === active ? "text-accent-700" : "text-slate-500"}`}
        >
          {x.label}
          {x.id === active && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-accent-600" />}
        </span>
      ))}
    </div>
  );
}

function DesktopChrome({ tab, children }: { tab: Tab; children: ReactNode }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6">
        <div className="flex items-center gap-8">
          <Logo />
          <span className="text-sm font-medium text-slate-900">{t.nav.myTrips}</span>
          <span className="text-sm font-medium text-slate-500">{t.nav.newTrip}</span>
        </div>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-100 text-sm font-semibold text-accent-800">M</span>
      </div>
      <div className="shrink-0 px-6 pb-4 pt-5">
        <TripHeader />
      </div>
      <Tabs active={tab} />
      <div className="min-h-0 flex-1 overflow-hidden px-6 pt-4">{children}</div>
    </div>
  );
}

function PhoneChrome({ tab, children }: { tab: Tab; children: ReactNode }) {
  return (
    <div className="flex h-full flex-col">
      <div className="h-11 shrink-0 bg-white" />
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4">
        <Logo />
        <span className="flex h-9 w-9 flex-col items-center justify-center gap-1 rounded-lg">
          <span className="h-0.5 w-5 rounded bg-slate-700" />
          <span className="h-0.5 w-5 rounded bg-slate-700" />
          <span className="h-0.5 w-5 rounded bg-slate-700" />
        </span>
      </div>
      <div className="shrink-0 px-4 pb-3 pt-4">
        <TripHeader compact />
      </div>
      <Tabs active={tab} padX="px-2" />
      <div className="relative min-h-0 flex-1 overflow-hidden px-4 pt-3">{children}</div>
    </div>
  );
}

/** Fades the bottom edge of a cut-off list. */
function FadeOut() {
  return <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-50 to-transparent" />;
}

/* ---------- Desktop mockups ---------- */

export function TimelineDesktopMock({ bundle }: { bundle: TripBundle }) {
  return (
    <DemoTripProvider bundle={bundle} scope="m-timeline">
      <DesktopChrome tab="timeline">
        <div className="grid h-full grid-cols-2 gap-8">
          <div className="relative overflow-hidden">
            <Timeline expanded={EMPTY} onToggle={noop} highlightId={null} idPrefix="m-timeline-" />
            <FadeOut />
          </div>
          <MapMock className="h-full pb-4" />
        </div>
      </DesktopChrome>
    </DemoTripProvider>
  );
}

export function MapDesktopMock({ bundle }: { bundle: TripBundle }) {
  return (
    <DemoTripProvider bundle={bundle} scope="m-map">
      <DesktopChrome tab="map">
        <MapMock className="h-full pb-4" filterable />
      </DesktopChrome>
    </DemoTripProvider>
  );
}

export function StopDesktopMock({ bundle }: { bundle: TripBundle }) {
  const scope = "m-stop";
  const pena = bundle.stops.find((s) => s.place_name === "Pena palee");
  const expanded = useMemo(() => new Set(pena ? [`${scope}-${pena.id}`] : []), [pena]);
  return (
    <DemoTripProvider bundle={bundle} scope={scope} onlyDays={[2]}>
      <DesktopChrome tab="timeline">
        <div className="grid h-full grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-8">
          <div className="relative overflow-hidden">
            <Timeline expanded={expanded} onToggle={noop} highlightId={null} idPrefix={`${scope}-`} />
            <FadeOut />
          </div>
          <PackingList />
        </div>
      </DesktopChrome>
    </DemoTripProvider>
  );
}

function PackingList() {
  const { checklists, items } = useTrip();
  const list = checklists.find((c) => !c.stop_id);
  if (!list) return null;
  return (
    <div className="pt-2">
      <p className="mb-3 text-lg font-semibold">{t.checklist.tripLists}</p>
      <Checklist checklist={list} items={items.filter((i) => i.checklist_id === list.id)} />
    </div>
  );
}

export function CostsDesktopMock({ bundle }: { bundle: TripBundle }) {
  return (
    <DemoTripProvider bundle={bundle} scope="m-costs">
      <DesktopChrome tab="costs">
        <CostsSummary />
      </DesktopChrome>
    </DemoTripProvider>
  );
}

export function ShareDesktopMock({ bundle }: { bundle: TripBundle }) {
  return (
    <DemoTripProvider bundle={bundle} scope="m-share">
      <div className="relative h-full">
        <DesktopChrome tab="timeline">
          <div className="grid h-full grid-cols-2 gap-8">
            <div className="overflow-hidden">
              <Timeline expanded={EMPTY} onToggle={noop} highlightId={null} idPrefix="m-share-" />
            </div>
            <MapMock className="h-full pb-4" />
          </div>
        </DesktopChrome>
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/40">
          <ShareDialogMock />
        </div>
      </div>
    </DemoTripProvider>
  );
}

/** Static copy of ShareDialog (the real one loads links from the server). */
function ShareDialogMock() {
  const links = [
    { id: "v", permission: "view" as const, url: "https://tripline.app/share/Vb7kQ2xN9pLr4sWm…" },
    { id: "e", permission: "edit" as const, url: "https://tripline.app/share/Ke3Zt8yHq1MvB6dP…" },
  ];
  return (
    <div className="w-[520px] rounded-2xl bg-white p-6 shadow-2xl">
      <div className="flex items-center justify-between">
        <p className="text-lg font-semibold">{t.share.title}</p>
        <span className="text-xl leading-none text-slate-400">×</span>
      </div>
      <p className="mt-2 text-sm text-slate-600">{t.share.intro}</p>
      <p className="field-label mt-4">{t.share.permission}</p>
      <div className="grid grid-cols-2 gap-2">
        {(["view", "edit"] as const).map((p) => (
          <div key={p} className={`flex gap-3 rounded-xl border p-3 ${p === "view" ? "border-accent-500 bg-accent-50" : "border-slate-200"}`}>
            <span className={`mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-2 ${p === "view" ? "border-accent-600 bg-accent-600 shadow-[inset_0_0_0_2px_white]" : "border-slate-300"}`} />
            <span>
              <span className="block text-sm font-medium">{p === "view" ? t.share.view : t.share.edit}</span>
              <span className="block text-xs text-slate-500">{p === "view" ? t.share.viewHint : t.share.editHint}</span>
            </span>
          </div>
        ))}
      </div>
      <span className="mt-3 flex w-full justify-center rounded-xl bg-accent-600 px-4 py-2.5 text-sm font-medium text-white">{t.share.create}</span>
      <p className="mt-5 text-sm font-semibold text-slate-700">{t.share.active}</p>
      <ul className="mt-2 space-y-2">
        {links.map((link) => (
          <li key={link.id} className="rounded-xl border border-slate-200 p-3">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  link.permission === "edit" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-700"
                }`}
              >
                {link.permission === "edit" ? t.share.edit : t.share.view}
              </span>
              <span className="flex gap-1 text-sm">
                <span className="rounded-lg border border-slate-300 px-3 py-1 font-medium">{link.id === "v" ? t.share.copied : t.share.copy}</span>
                <span className="rounded-lg px-2 py-1 font-medium text-red-600">{t.share.revoke}</span>
              </span>
            </div>
            <p className="mt-2 truncate rounded-lg bg-slate-50 px-2 py-1.5 font-mono text-xs text-slate-600">{link.url}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Phone mockups ---------- */

export function PhoneTimelineMock({ bundle }: { bundle: TripBundle }) {
  return (
    <DemoTripProvider bundle={bundle} scope="m-phone-timeline">
      <PhoneChrome tab="timeline">
        <Timeline expanded={EMPTY} onToggle={noop} highlightId={null} idPrefix="m-phone-timeline-" />
        <FadeOut />
        <span className="absolute bottom-6 right-5 rounded-full bg-accent-600 px-5 py-3.5 text-sm font-medium text-white shadow-lg">
          + {t.stop.add}
        </span>
      </PhoneChrome>
    </DemoTripProvider>
  );
}

export function PhoneMapMock({ bundle, scope = "m-phone-map" }: { bundle: TripBundle; scope?: string }) {
  return (
    <DemoTripProvider bundle={bundle} scope={scope}>
      <PhoneChrome tab="map">
        <MapMock className="h-full pb-4" filterable />
      </PhoneChrome>
    </DemoTripProvider>
  );
}

/* ---------- Hero: a stop slides in and the day total ticks up ---------- */

const HERO_DAY = 1; // Belém day
const HERO_NEW_STOP = "Pastéis de Belém";

export function HeroTimelineMock({ bundle }: { bundle: TripBundle }) {
  return (
    <DemoTripProvider bundle={bundle} scope="m-hero">
      <DesktopChrome tab="timeline">
        <div className="grid h-full grid-cols-2 gap-8">
          <HeroDay />
          <MapMock className="h-full pb-4" />
        </div>
      </DesktopChrome>
    </DemoTripProvider>
  );
}

function HeroDay() {
  const { days, trip } = useTrip();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const day = days[HERO_DAY];
  const newStop = day.stops.find((s) => s.place_name === HERO_NEW_STOP);
  const fullTotal = sumByCurrency(day.stops)[trip.currency] ?? 0;
  const startTotal = fullTotal - (newStop?.price ?? 0);

  const [added, setAdded] = useState(false);
  const [total, setTotal] = useState(startTotal);

  useEffect(() => {
    if (reduce) {
      setAdded(true);
      setTotal(fullTotal);
      return;
    }
    if (!inView) return;
    let controls: ReturnType<typeof animate> | undefined;
    const timer = window.setTimeout(() => {
      setAdded(true);
      controls = animate(startTotal, fullTotal, {
        duration: 0.8,
        delay: 0.25,
        ease: EASE_OUT,
        onUpdate: (v) => setTotal(Math.round(v)),
      });
    }, HERO.demoDelay * 1000);
    return () => {
      window.clearTimeout(timer);
      controls?.stop();
    };
  }, [inView, reduce, startTotal, fullTotal]);

  const visible = day.stops.filter((s) => added || s !== newStop);
  const color = dayColor(day.index);

  return (
    <div ref={ref} className="relative">
      <DayHeader id="hero-day" index={day.index} date={day.date} total={formatMoney(total, trip.currency)} />
      <div className="relative mt-2">
        <span className="absolute bottom-2 left-[11px] top-2 w-0.5 rounded-full" style={{ backgroundColor: `${color}33` }} />
        <AnimatePresence initial={false}>
          {visible.map((stop, i) => (
            <motion.div
              key={stop.id}
              layout="position"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className="pb-3"
            >
              <ol className="relative pl-6">
                <StopCard
                  stop={stop}
                  number={i + 1}
                  color={color}
                  expanded={false}
                  onToggle={noop}
                  highlighted={stop === newStop && added && !reduce}
                  isFirst={i === 0}
                  isLast={i === visible.length - 1}
                />
              </ol>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
