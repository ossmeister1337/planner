"use client";

import { useMapsLibrary } from "@vis.gl/react-google-maps";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { t } from "@/lib/i18n";
import type { PlaceValue } from "@/lib/types";
import { hasMapsKey } from "./MapsProvider";

interface PlaceSearchProps {
  value: PlaceValue | null;
  onChange: (value: PlaceValue | null) => void;
  invalid?: boolean;
}

/** Google Places autocomplete. Falls back to manual entry when no Maps key is configured. */
export function PlaceSearch(props: PlaceSearchProps) {
  return hasMapsKey ? <GooglePlaceSearch {...props} /> : <ManualPlace {...props} />;
}

interface Suggestion {
  placeId: string;
  main: string;
  secondary: string;
  prediction: google.maps.places.PlacePrediction;
}

function GooglePlaceSearch({ value, onChange, invalid }: PlaceSearchProps) {
  const places = useMapsLibrary("places");
  const inputId = useId();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [loading, setLoading] = useState(false);
  const sessionRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const requestRef = useRef(0);

  useEffect(() => {
    if (!places || query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const requestId = ++requestRef.current;
    const handle = window.setTimeout(async () => {
      sessionRef.current ??= new places.AutocompleteSessionToken();
      setLoading(true);
      try {
        const { suggestions: raw } = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: query,
          sessionToken: sessionRef.current,
        });
        if (requestId !== requestRef.current) return;
        setSuggestions(
          raw
            .map((s) => s.placePrediction)
            .filter((p): p is google.maps.places.PlacePrediction => Boolean(p))
            .map((p) => ({
              placeId: p.placeId,
              main: p.mainText?.text ?? p.text.text,
              secondary: p.secondaryText?.text ?? "",
              prediction: p,
            })),
        );
        setActive(-1);
        setOpen(true);
      } catch (err) {
        console.error(err);
        if (requestId === requestRef.current) setSuggestions([]);
      } finally {
        if (requestId === requestRef.current) setLoading(false);
      }
    }, 250);
    return () => window.clearTimeout(handle);
  }, [places, query]);

  async function select(s: Suggestion) {
    setOpen(false);
    setQuery("");
    try {
      const place = s.prediction.toPlace();
      await place.fetchFields({ fields: ["id", "displayName", "formattedAddress", "location"] });
      onChange({
        place_id: place.id,
        place_name: place.displayName ?? s.main,
        address: place.formattedAddress ?? s.secondary ?? null,
        lat: place.location?.lat() ?? null,
        lng: place.location?.lng() ?? null,
      });
    } catch (err) {
      console.error(err);
      onChange({ place_id: s.placeId, place_name: s.main, address: s.secondary || null, lat: null, lng: null });
    } finally {
      sessionRef.current = null; // a session ends with a Place Details request
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!open || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a <= 0 ? suggestions.length - 1 : a - 1));
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      select(suggestions[active]);
    } else if (e.key === "Escape") {
      e.stopPropagation();
      setOpen(false);
    }
  }

  if (value) {
    return <SelectedPlace value={value} onClear={() => onChange(null)} />;
  }

  return (
    <div className="relative">
      <label htmlFor={inputId} className="field-label">{t.stop.location}</label>
      <input
        id={inputId}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open && suggestions.length > 0}
        aria-controls={listId}
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        aria-invalid={invalid || undefined}
        autoComplete="off"
        className="field-input"
        placeholder={t.place.searchPlaceholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={onKeyDown}
        onFocus={() => suggestions.length > 0 && setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
      />
      {loading && <span className="absolute right-3 top-[2.35rem] text-xs text-slate-400">{t.place.loading}</span>}
      {open && query.trim().length >= 2 && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-10 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-soft"
        >
          {suggestions.map((s, i) => (
            <li
              key={s.placeId}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => select(s)}
              className={`cursor-pointer px-3 py-2 ${i === active ? "bg-accent-50" : "hover:bg-slate-50"}`}
            >
              <span className="block text-sm font-medium text-slate-900">{s.main}</span>
              {s.secondary && <span className="block text-xs text-slate-500">{s.secondary}</span>}
            </li>
          ))}
          {!loading && suggestions.length === 0 && (
            <li className="px-3 py-2 text-sm text-slate-500">{t.place.noResults}</li>
          )}
        </ul>
      )}
    </div>
  );
}

function SelectedPlace({ value, onClear }: { value: PlaceValue; onClear: () => void }) {
  return (
    <div>
      <span className="field-label">{t.stop.location}</span>
      <div className="flex items-start justify-between gap-3 rounded-xl border border-accent-200 bg-accent-50/60 px-3 py-2.5">
        <div className="min-w-0">
          <p className="font-medium text-slate-900">{value.place_name}</p>
          {value.address && <p className="text-sm text-slate-600">{value.address}</p>}
        </div>
        <button type="button" onClick={onClear} className="focus-ring shrink-0 rounded-lg px-2 py-1 text-sm font-medium text-accent-700 hover:bg-accent-100">
          {t.place.change}
        </button>
      </div>
    </div>
  );
}

function ManualPlace({ value, onChange, invalid }: PlaceSearchProps) {
  const nameId = useId();
  const addressId = useId();
  const update = (patch: Partial<PlaceValue>) => {
    const next: PlaceValue = {
      place_id: null,
      lat: value?.lat ?? null,
      lng: value?.lng ?? null,
      place_name: value?.place_name ?? "",
      address: value?.address ?? null,
      ...patch,
    };
    onChange(next.place_name || next.address ? next : null);
  };
  return (
    <fieldset className="space-y-2">
      <legend className="field-label">{t.stop.location}</legend>
      <p className="text-xs text-slate-500">{t.place.manualHint}</p>
      <label htmlFor={nameId} className="sr-only">{t.place.manualName}</label>
      <input
        id={nameId}
        className="field-input"
        placeholder={t.place.manualName}
        value={value?.place_name ?? ""}
        maxLength={200}
        aria-invalid={invalid || undefined}
        onChange={(e) => update({ place_name: e.target.value })}
      />
      <label htmlFor={addressId} className="sr-only">{t.place.manualAddress}</label>
      <input
        id={addressId}
        className="field-input"
        placeholder={t.place.manualAddress}
        value={value?.address ?? ""}
        maxLength={300}
        onChange={(e) => update({ address: e.target.value || null })}
      />
    </fieldset>
  );
}
