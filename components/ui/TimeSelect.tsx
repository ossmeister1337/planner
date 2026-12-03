"use client";

import { useId } from "react";
import { t } from "@/lib/i18n";

const HOURS = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, "0"));
const MINUTE_STEP = 5;
const BASE_MINUTES = Array.from({ length: 60 / MINUTE_STEP }, (_, i) => String(i * MINUTE_STEP).padStart(2, "0"));

interface TimeSelectProps {
  label: string;
  /** "HH:MM" (24h) or "" for no time. */
  value: string;
  onChange: (value: string) => void;
}

/** 24-hour time picker as two dropdowns (hour + minute). Hour "––" clears the time. */
export function TimeSelect({ label, value, onChange }: TimeSelectProps) {
  const id = useId();
  const [hour = "", minute = ""] = value ? value.split(":") : [];
  // Keep an existing off-step minute (e.g. 10:07) selectable.
  const minutes = minute && !BASE_MINUTES.includes(minute) ? [...BASE_MINUTES, minute].sort() : BASE_MINUTES;

  return (
    <fieldset className="min-w-0">
      <legend className="field-label">{label}</legend>
      <div className="flex items-center gap-1.5">
        <select
          id={`${id}-h`}
          aria-label={t.picker.hour}
          className="field-input w-[5.25rem] tabular-nums"
          value={hour}
          onChange={(e) => onChange(e.target.value ? `${e.target.value}:${minute || "00"}` : "")}
        >
          <option value="">––</option>
          {HOURS.map((h) => (
            <option key={h} value={h}>{h}</option>
          ))}
        </select>
        <span aria-hidden="true" className="font-semibold text-slate-500">:</span>
        <select
          aria-label={t.picker.minute}
          className="field-input w-[5.25rem] tabular-nums"
          value={minute}
          disabled={!hour}
          onChange={(e) => onChange(`${hour}:${e.target.value}`)}
        >
          {!hour && <option value="">––</option>}
          {minutes.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>
    </fieldset>
  );
}
