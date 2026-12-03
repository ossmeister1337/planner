"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Timeline } from "@/components/trip/Timeline";
import { useTrip } from "@/components/trip/TripContext";
import { t } from "@/lib/i18n";
import { DURATION, EASE_OUT } from "@/lib/motion";
import type { TripBundle } from "@/lib/types";
import { CtaLink } from "./CtaLink";
import { AnimatedChecklist } from "./mockups/AnimatedChecklist";
import { DemoTripProvider } from "./mockups/DemoTripProvider";
import { MapMock } from "./mockups/MapMock";
import { Reveal } from "./Reveal";
import { useMotionPrefs } from "./useMotionPrefs";

const D = t.landing.demo;
type Tab = 0 | 1 | 2;
const PANEL_VARS = { "--nav-h": "0px", "--tabs-h": "0px" } as CSSProperties;

/** Live, read-only demo trip: timeline, map and checklists. Pins highlight stops. */
export function DemoTabs({ bundle }: { bundle: TripBundle }) {
  return (
    <DemoTripProvider bundle={bundle} scope="demo">
      <Reveal className="mt-12">
        <DemoPanel />
      </Reveal>
    </DemoTripProvider>
  );
}

function DemoPanel() {
  const { reduce } = useMotionPrefs();
  const [tab, setTab] = useState<Tab>(0);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [pendingScroll, setPendingScroll] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const toggle = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const showStop = useCallback((id: string) => {
    setTab(0);
    setHighlightId(id);
    setPendingScroll(id);
  }, []);

  // Scroll the timeline panel (not the page) to the highlighted stop.
  useEffect(() => {
    if (!pendingScroll || tab !== 0) return;
    const frame = window.requestAnimationFrame(() => {
      const box = scroller.current;
      const el = box?.querySelector<HTMLElement>(`[id="stop-${pendingScroll}"]`);
      if (box && el) {
        const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 64;
        box.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
      }
      setPendingScroll(null);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pendingScroll, tab, reduce]);

  useEffect(() => {
    if (!highlightId) return;
    const id = window.setTimeout(() => setHighlightId(null), 2600);
    return () => window.clearTimeout(id);
  }, [highlightId]);

  function onTabKey(e: KeyboardEvent) {
    const delta = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    const target = e.key === "Home" ? 0 : e.key === "End" ? 2 : delta ? ((tab + delta + 3) % 3) : null;
    if (target == null) return;
    e.preventDefault();
    setTab(target as Tab);
    tabRefs.current[target]?.focus();
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50 shadow-[0_20px_60px_-24px_rgba(15,23,42,0.3)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-3 sm:px-5">
        <div role="tablist" aria-label={D.tabsLabel} onKeyDown={onTabKey} className="flex">
          {D.tabs.map((label, i) => (
            <button
              key={label}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={`demo-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={tab === i}
              aria-controls={`demo-panel-${i}`}
              tabIndex={tab === i ? 0 : -1}
              onClick={() => setTab(i as Tab)}
              className={`focus-ring relative px-3 py-4 text-sm font-semibold transition-colors sm:px-4 ${
                tab === i ? "text-accent-700" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {label}
              {tab === i && (
                <motion.span
                  layoutId="demo-tab-underline"
                  className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-accent-600"
                  transition={{ duration: DURATION.fast, ease: EASE_OUT }}
                />
              )}
            </button>
          ))}
        </div>
        <CtaLink href="/demo" variant="outline" size="sm" arrow className="mb-3 sm:mb-0">
          {D.open}
        </CtaLink>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab}
          id={`demo-panel-${tab}`}
          role="tabpanel"
          aria-labelledby={`demo-tab-${tab}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: DURATION.fast, ease: EASE_OUT }}
          className="p-3 sm:p-5"
          style={PANEL_VARS}
        >
          {tab === 0 && (
            <div className="grid gap-5 lg:grid-cols-2">
              <div ref={scroller} className="h-[440px] overflow-y-auto overscroll-contain rounded-xl pr-1 sm:h-[520px]" tabIndex={0} aria-label={t.tabs.timeline}>
                <Timeline expanded={expanded} onToggle={toggle} highlightId={highlightId} idPrefix="demo-" />
              </div>
              <div className="flex h-[320px] flex-col sm:h-[520px]">
                <p className="mb-2 text-xs font-medium text-slate-500">{D.mapHint} →</p>
                <MapMock className="min-h-0 flex-1" interactive selectedId={highlightId} onSelect={showStop} />
              </div>
            </div>
          )}
          {tab === 1 && <MapMock className="h-[440px] sm:h-[560px]" interactive filterable onSelect={showStop} />}
          {tab === 2 && <DemoChecklists />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function DemoChecklists() {
  const { checklists, items, stops } = useTrip();
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {checklists.map((list) => {
        const stop = stops.find((s) => s.id === list.stop_id);
        return (
          <AnimatedChecklist
            key={list.id}
            title={list.title}
            subtitle={stop ? stop.place_name : t.checklist.tripLists}
            items={items.filter((i) => i.checklist_id === list.id)}
            interactive
          />
        );
      })}
    </div>
  );
}
