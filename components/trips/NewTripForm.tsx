"use client";

import { useActionState, useState } from "react";
import { createTrip, type NewTripState } from "@/app/actions/trips";
import { Card } from "@/components/ui/Card";
import { DateSelect } from "@/components/ui/DateSelect";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { t } from "@/lib/i18n";
import { CURRENCIES } from "@/lib/money";

/** `today` is YYYY-MM-DD, computed on the server so SSR and client agree. */
export function NewTripForm({ today }: { today: string }) {
  const [state, action, pending] = useActionState<NewTripState, FormData>(createTrip, {});
  const [start, setStart] = useState(today);
  const [end, setEnd] = useState(today);
  const year = Number(today.slice(0, 4));

  function changeStart(value: string) {
    setStart(value);
    if (end < value) setEnd(value);
  }

  return (
    <Card className="mt-6">
      <form action={action} className="space-y-4">
        <div>
          <label htmlFor="name" className="field-label">{t.trips.name}</label>
          <input id="name" name="name" required maxLength={120} className="field-input" placeholder={t.trips.namePlaceholder} />
        </div>
        <div>
          <label htmlFor="destination" className="field-label">{t.trips.destination}</label>
          <input id="destination" name="destination" maxLength={120} className="field-input" placeholder={t.trips.destinationPlaceholder} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-3">
          <DateSelect label={t.trips.startDate} name="start_date" value={start} onChange={changeStart} fromYear={year - 1} toYear={year + 5} />
          <DateSelect
            label={t.trips.endDate}
            name="end_date"
            value={end}
            onChange={(v) => setEnd(v < start ? start : v)}
            fromYear={year - 1}
            toYear={year + 5}
          />
        </div>
        <div>
          <label htmlFor="currency" className="field-label">{t.trips.currency}</label>
          <select id="currency" name="currency" defaultValue="EUR" className="field-input">
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        {state.error && (
          <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
        )}
        <PrimaryButton type="submit" loading={pending} className="w-full">
          {t.trips.create}
        </PrimaryButton>
      </form>
    </Card>
  );
}
