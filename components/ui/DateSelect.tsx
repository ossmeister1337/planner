"use client";

import { locale, t } from "@/lib/i18n";

const monthFmt = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" });
const MONTHS = Array.from({ length: 12 }, (_, i) => monthFmt.format(new Date(Date.UTC(2000, i, 1))));

const pad = (n: number) => String(n).padStart(2, "0");
const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

interface DateSelectProps {
  label: string;
  /** Form field name; the value is submitted as YYYY-MM-DD via a hidden input. */
  name?: string;
  /** YYYY-MM-DD */
  value: string;
  onChange: (value: string) => void;
  /** First selectable year. */
  fromYear: number;
  toYear: number;
}

/** Date picker as three dropdowns: day, month (by name), year. */
export function DateSelect({ label, name, value, onChange, fromYear, toYear }: DateSelectProps) {
  const [y, m, d] = value.split("-").map(Number);
  const years = Array.from({ length: toYear - fromYear + 1 }, (_, i) => fromYear + i);
  if (!years.includes(y)) years.push(y);

  function set(year: number, month: number, day: number) {
    onChange(`${year}-${pad(month)}-${pad(Math.min(day, daysInMonth(year, month)))}`);
  }

  return (
    <fieldset className="min-w-0">
      <legend className="field-label">{label}</legend>
      {name && <input type="hidden" name={name} value={value} />}
      <div className="grid grid-cols-[5rem_minmax(0,1fr)_6rem] gap-2">
        <select aria-label={t.picker.day} className="field-input tabular-nums" value={d} onChange={(e) => set(y, m, Number(e.target.value))}>
          {Array.from({ length: daysInMonth(y, m) }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>{n}.</option>
          ))}
        </select>
        <select aria-label={t.picker.month} className="field-input" value={m} onChange={(e) => set(y, Number(e.target.value), d)}>
          {MONTHS.map((name, i) => (
            <option key={name} value={i + 1}>{name}</option>
          ))}
        </select>
        <select aria-label={t.picker.year} className="field-input tabular-nums" value={y} onChange={(e) => set(Number(e.target.value), m, d)}>
          {years.map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
      </div>
    </fieldset>
  );
}
