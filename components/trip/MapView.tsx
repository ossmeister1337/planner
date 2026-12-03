"use client";

import { AdvancedMarker, InfoWindow, Map, useMap } from "@vis.gl/react-google-maps";
import { useEffect, useMemo, useState } from "react";
import { formatTime } from "@/lib/dates";
import { dayColor } from "@/lib/days";
import { t } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import type { Stop } from "@/lib/types";
import { MAP_ID, hasMapsKey } from "./MapsProvider";
import { useTrip } from "./TripContext";

interface Pin {
  stop: Stop & { lat: number; lng: number };
  dayIndex: number;
  number: number;
}

/** Map with all stops as numbered, day-coloured pins and a day filter. */
export function MapView({ className = "h-[70dvh]" }: { className?: string }) {
  const { days, actions } = useTrip();
  const [filter, setFilter] = useState<number | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const pins = useMemo<Pin[]>(
    () =>
      days.flatMap((day) =>
        day.stops
          .map((stop, i) => ({ stop, dayIndex: day.index, number: i + 1 }))
          .filter((p): p is Pin => p.stop.lat != null && p.stop.lng != null),
      ),
    [days],
  );
  const visible = filter === "all" ? pins : pins.filter((p) => p.dayIndex === filter);
  const selected = visible.find((p) => p.stop.id === selectedId) ?? null;

  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label={t.map.filter} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        <Chip active={filter === "all"} onClick={() => setFilter("all")}>{t.map.all}</Chip>
        {days.map((d) => (
          <Chip key={d.date} active={filter === d.index} color={dayColor(d.index)} onClick={() => setFilter(d.index)}>
            {t.day.label(d.index + 1)}
          </Chip>
        ))}
      </div>

      <div className={`relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-soft ${className}`}>
        {!hasMapsKey ? (
          <div className="flex h-full items-center justify-center p-6 text-center text-sm text-slate-500">{t.map.noKey}</div>
        ) : (
          <>
            <Map
              mapId={MAP_ID}
              defaultCenter={{ lat: 54.6872, lng: 25.2797 }}
              defaultZoom={4}
              gestureHandling="greedy"
              disableDefaultUI
              zoomControl
              fullscreenControl
              clickableIcons={false}
              onClick={() => setSelectedId(null)}
              style={{ width: "100%", height: "100%" }}
            >
              <FitBounds pins={visible} />
              {visible.map((p) => (
                <AdvancedMarker
                  key={p.stop.id}
                  position={{ lat: p.stop.lat, lng: p.stop.lng }}
                  title={`${t.day.label(p.dayIndex + 1)} · ${p.number}. ${p.stop.place_name}`}
                  onClick={() => setSelectedId(p.stop.id)}
                  zIndex={p.stop.id === selectedId ? 1000 : undefined}
                >
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-sm font-bold text-white shadow-md"
                    style={{ backgroundColor: dayColor(p.dayIndex) }}
                  >
                    {p.number}
                  </span>
                </AdvancedMarker>
              ))}
              {selected && (
                <InfoWindow
                  position={{ lat: selected.stop.lat, lng: selected.stop.lng }}
                  pixelOffset={[0, -36]}
                  onCloseClick={() => setSelectedId(null)}
                  headerDisabled
                >
                  <div className="max-w-[220px] p-1 font-sans">
                    <p className="text-xs font-semibold" style={{ color: dayColor(selected.dayIndex) }}>
                      {t.day.label(selected.dayIndex + 1)}
                      {formatTime(selected.stop.time) ? ` · ${formatTime(selected.stop.time)}` : ""}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">{selected.stop.place_name}</p>
                    {selected.stop.price != null && (
                      <p className="text-sm text-slate-600">{formatMoney(selected.stop.price, selected.stop.currency)}</p>
                    )}
                    {selected.stop.description && <p className="mt-1 line-clamp-2 text-xs text-slate-500">{selected.stop.description}</p>}
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        className="focus-ring rounded-lg bg-accent-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-accent-700"
                        onClick={() => actions.showInTimeline(selected.stop.id)}
                      >
                        {t.stop.openInTimeline}
                      </button>
                      <button
                        type="button"
                        className="focus-ring rounded-lg px-2 py-1 text-xs text-slate-600 hover:bg-slate-100"
                        onClick={() => setSelectedId(null)}
                      >
                        {t.map.close}
                      </button>
                    </div>
                  </div>
                </InfoWindow>
              )}
            </Map>
            {visible.length === 0 && (
              <div className="pointer-events-none absolute inset-x-4 top-4 rounded-xl bg-white/95 px-4 py-3 text-center text-sm text-slate-600 shadow-soft">
                {t.map.noStops}
              </div>
            )}
          </>
        )}
      </div>

      {/* Screen-reader & keyboard friendly list of what the map shows. */}
      <ul className="sr-only">
        {visible.map((p) => (
          <li key={p.stop.id}>
            <button type="button" onClick={() => actions.showInTimeline(p.stop.id)}>
              {t.day.label(p.dayIndex + 1)}, {p.number}. {p.stop.place_name} – {t.stop.openInTimeline}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FitBounds({ pins }: { pins: Pin[] }) {
  const map = useMap();
  const key = pins.map((p) => p.stop.id).join(",");
  useEffect(() => {
    if (!map || pins.length === 0) return;
    if (pins.length === 1) {
      map.setCenter({ lat: pins[0].stop.lat, lng: pins[0].stop.lng });
      map.setZoom(14);
      return;
    }
    const bounds = new google.maps.LatLngBounds();
    pins.forEach((p) => bounds.extend({ lat: p.stop.lat, lng: p.stop.lng }));
    map.fitBounds(bounds, 56);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key]);
  return null;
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
