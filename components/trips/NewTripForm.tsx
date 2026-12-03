"use client";

import { useActionState, useState } from "react";
import { createTrip, type NewTripState } from "@/app/actions/trips";
import { Card } from "@/components/ui/Card";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { t } from "@/lib/i18n";
import { CURRENCIES } from "@/lib/money";

export function NewTripForm() {
  const [state, action, pending] = useActionState<NewTripState, FormData>(createTrip, {});
  const [start, setStart] = useState("");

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
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="start_date" className="field-label">{t.trips.startDate}</label>
            <input id="start_date" name="start_date" type="date" required className="field-input" value={start} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div>
            <label htmlFor="end_date" className="field-label">{t.trips.endDate}</label>
            <input id="end_date" name="end_date" type="date" required min={start || undefined} className="field-input" />
          </div>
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
