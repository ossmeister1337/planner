"use client";

import { motion, useInView } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTrip } from "@/components/trip/TripContext";
import { dayColor } from "@/lib/days";
import { t } from "@/lib/i18n";
import { PIN_DROP, PIN_STAGGER } from "@/lib/motion";

/**
 * Stylised, API-free map of Lisbon → Sintra → Cabo da Roca with the trip's
 * day-coloured, numbered pins. Pins drop in when the map scrolls into view.
 */

// Geographic window (lng/lat) mapped onto the map box.
const BOUNDS = { west: -9.54, east: -9.1, north: 38.83, south: 38.665 };
const PIN = 28; // px
const MIN_GAP = 31; // px between pin centres

const project = (lat: number, lng: number) => ({
  x: (lng - BOUNDS.west) / (BOUNDS.east - BOUNDS.west),
  y: (BOUNDS.north - lat) / (BOUNDS.north - BOUNDS.south),
});

interface Pin {
  id: string;
  dayIndex: number;
  number: number;
  name: string;
  x: number; // 0..1
  y: number; // 0..1
}

/** Nudge overlapping pins apart (in pixels for the current box size). */
function spread(pins: Pin[], w: number, h: number): Pin[] {
  if (!w || !h) return pins;
  const pts = pins.map((p) => ({ ...p, px: p.x * w, py: p.y * h }));
  for (let iter = 0; iter < 60; iter++) {
    let moved = false;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i];
        const b = pts[j];
        let dx = b.px - a.px;
        let dy = b.py - a.py;
        let d = Math.hypot(dx, dy);
        if (d >= MIN_GAP) continue;
        if (d < 0.01) {
          dx = (j % 2 ? 1 : -1) * 0.7;
          dy = 0.7;
          d = 1;
        }
        const push = (MIN_GAP - d) / 2;
        a.px -= (dx / d) * push;
        a.py -= (dy / d) * push;
        b.px += (dx / d) * push;
        b.py += (dy / d) * push;
        moved = true;
      }
    }
    if (!moved) break;
  }
  const pad = PIN / 2 + 2;
  return pts.map(({ px, py, ...p }) => ({
    ...p,
    x: Math.min(w - pad, Math.max(pad, px)) / w,
    y: Math.min(h - pad, Math.max(pad, py)) / h,
  }));
}

interface MapMockProps {
  className?: string;
  /** Show the day filter chips above the map. */
  filterable?: boolean;
  selectedId?: string | null;
  onSelect?: (stopId: string) => void;
  /** Accessible label for interactive use. */
  interactive?: boolean;
}

export function MapMock({ className = "h-full", filterable = false, selectedId = null, onSelect, interactive = false }: MapMockProps) {
  const { days } = useTrip();
  const boxRef = useRef<HTMLDivElement>(null);
  const inView = useInView(boxRef, { once: true, amount: 0.3 });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [filter, setFilter] = useState<number | "all">("all");

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize((s) => (Math.abs(s.w - width) < 1 && Math.abs(s.h - height) < 1 ? s : { w: width, h: height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const raw = useMemo<Pin[]>(
    () =>
      days.flatMap((day) =>
        day.stops
          .map((s, i) => ({ s, i }))
          .filter(({ s }) => s.lat != null && s.lng != null)
          .map(({ s, i }) => ({ id: s.id, dayIndex: day.index, number: i + 1, name: s.place_name, ...project(s.lat!, s.lng!) })),
      ),
    [days],
  );
  const pins = useMemo(() => spread(raw, size.w, size.h), [raw, size.w, size.h]);

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {filterable && (
        <div role="group" aria-label={t.map.filter} className="flex shrink-0 gap-2 overflow-x-auto">
          <Chip active={filter === "all"} onClick={() => setFilter("all")}>{t.map.all}</Chip>
          {days.map((d) => (
            <Chip key={d.date} active={filter === d.index} color={dayColor(d.index)} onClick={() => setFilter(d.index)}>
              {t.day.label(d.index + 1)}
            </Chip>
          ))}
        </div>
      )}

      <div ref={boxRef} className="relative min-h-0 flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-[#f3f0e8] shadow-soft">
        <MapBackdrop />
        {pins.map((p, i) => {
          const visible = filter === "all" || filter === p.dayIndex;
          const selected = selectedId === p.id;
          const label = `${t.day.label(p.dayIndex + 1)} · ${p.number}. ${p.name}`;
          return (
            <motion.div
              key={p.id}
              className="absolute"
              style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, marginLeft: -PIN / 2, marginTop: -PIN / 2, zIndex: selected ? 20 : 10 }}
              initial={{ opacity: 0, y: -18 }}
              animate={inView ? { opacity: 1, y: 0 } : undefined}
              transition={{ ...PIN_DROP, delay: i * PIN_STAGGER, opacity: { duration: 0.2, delay: i * PIN_STAGGER } }}
            >
              <button
                type="button"
                tabIndex={interactive && visible ? 0 : -1}
                aria-hidden={!interactive || !visible}
                aria-label={interactive ? label : undefined}
                title={interactive ? label : undefined}
                aria-pressed={interactive ? selected : undefined}
                onClick={() => onSelect?.(p.id)}
                className={`focus-ring flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-xs font-bold text-white shadow-md transition duration-300 ${
                  visible ? "opacity-100" : "pointer-events-none opacity-0"
                } ${selected ? "scale-125 ring-4 ring-white/70" : interactive ? "hover:scale-110" : ""}`}
                style={{ backgroundColor: dayColor(p.dayIndex) }}
              >
                {p.number}
              </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function Chip({ active, color, onClick, children }: { active: boolean; color?: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`focus-ring flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
        active ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
      }`}
    >
      {color && <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />}
      {children}
    </button>
  );
}

/** Land, ocean, the Tagus, parks, a few roads and place labels. Purely decorative. */
function MapBackdrop() {
  const pt = (lat: number, lng: number) => {
    const p = project(lat, lng);
    return `${(p.x * 100).toFixed(1)},${(p.y * 100).toFixed(1)}`;
  };
  const label = (lat: number, lng: number) => {
    const p = project(lat, lng);
    return { left: `${p.x * 100}%`, top: `${p.y * 100}%` };
  };

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        {/* Sintra hills and Monsanto park */}
        <ellipse cx="38" cy="22" rx="11" ry="12" fill="#dde8d2" />
        <ellipse cx="77" cy="62" rx="5" ry="7" fill="#dde8d2" />
        {/* Ocean (west) and the Tagus estuary (south) */}
        <path
          fill="#cfe3ec"
          d={`M0,0 L${pt(38.83, -9.485)} L${pt(38.8, -9.49)} L${pt(38.7804, -9.505)} L${pt(38.755, -9.49)} L${pt(38.72, -9.47)} L${pt(38.697, -9.43)} L${pt(38.69, -9.36)} L${pt(38.686, -9.3)} L${pt(38.691, -9.23)} L${pt(38.697, -9.19)} L${pt(38.704, -9.15)} L${pt(38.71, -9.125)} L${pt(38.725, -9.1)} L100,100 L0,100 Z`}
        />
        {/* Roads */}
        <g fill="none" stroke="#ffffff" strokeLinecap="round" vectorEffect="non-scaling-stroke">
          <path d={`M${pt(38.72, -9.14)} Q${pt(38.76, -9.25)} ${pt(38.795, -9.385)}`} strokeWidth="4" vectorEffect="non-scaling-stroke" />
          <path d={`M${pt(38.795, -9.385)} Q${pt(38.79, -9.45)} ${pt(38.7804, -9.495)}`} strokeWidth="3" vectorEffect="non-scaling-stroke" />
          <path d={`M${pt(38.7, -9.42)} Q${pt(38.695, -9.3)} ${pt(38.705, -9.15)}`} strokeWidth="3" vectorEffect="non-scaling-stroke" />
          <path d={`M${pt(38.774, -9.134)} L${pt(38.72, -9.14)}`} strokeWidth="3" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      <MapLabel style={label(38.735, -9.155)} className="text-slate-500">Lissabon</MapLabel>
      <MapLabel style={label(38.812, -9.37)} className="text-slate-500">Sintra</MapLabel>
      <MapLabel style={label(38.704, -9.42)} className="text-slate-400">Cascais</MapLabel>
      <MapLabel style={label(38.74, -9.535)} className="text-sky-700/50">Atlandi ookean</MapLabel>
      <MapLabel style={label(38.678, -9.22)} className="text-sky-700/50">Tejo</MapLabel>
    </div>
  );
}

function MapLabel({ style, className, children }: { style: React.CSSProperties; className: string; children: string }) {
  return (
    <span className={`absolute whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.14em] ${className}`} style={style}>
      {children}
    </span>
  );
}
