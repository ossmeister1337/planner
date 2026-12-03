"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { formatDayLong } from "@/lib/dates";
import { t } from "@/lib/i18n";
import { CURRENCIES } from "@/lib/money";
import type { PlaceValue, Stop } from "@/lib/types";
import { PlaceSearch } from "./PlaceSearch";
import { useTrip } from "./TripContext";

interface StopFormProps {
  open: boolean;
  onClose: () => void;
  stop?: Stop;
  defaultDate?: string;
}

/** Add / edit a stop: day, time, place, price + currency and a short description. */
export function StopForm({ open, onClose, stop, defaultDate }: StopFormProps) {
  const { days, trip, actions } = useTrip();
  const formId = useId();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [place, setPlace] = useState<PlaceValue | null>(null);
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState(trip.currency);
  const [description, setDescription] = useState("");
  const [placeError, setPlaceError] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDate(stop?.date ?? defaultDate ?? days[0]?.date ?? trip.start_date);
    setTime(stop?.time?.slice(0, 5) ?? "");
    setPlace(
      stop
        ? { place_id: stop.place_id, place_name: stop.place_name, address: stop.address, lat: stop.lat, lng: stop.lng }
        : null,
    );
    setPrice(stop?.price != null ? String(stop.price) : "");
    setCurrency(stop?.currency ?? trip.currency);
    setDescription(stop?.description ?? "");
    setPlaceError(false);
    setSaving(false);
  }, [open, stop, defaultDate, days, trip]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!place || !place.place_name.trim()) {
      setPlaceError(true);
      return;
    }
    setSaving(true);
    const ok = await actions.saveStop(
      {
        ...place,
        date,
        time: time || null,
        price: price === "" ? null : Number(price.replace(",", ".")),
        currency,
        description: description.trim() || null,
      },
      stop?.id,
    );
    setSaving(false);
    if (ok) onClose();
  }

  const currencies = CURRENCIES.includes(trip.currency as (typeof CURRENCIES)[number]) ? CURRENCIES : [trip.currency, ...CURRENCIES];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={stop ? t.stop.editTitle : t.stop.newTitle}
      footer={
        <>
          <PrimaryButton variant="secondary" onClick={onClose}>{t.stop.cancel}</PrimaryButton>
          <PrimaryButton type="submit" form={formId} loading={saving}>{t.stop.save}</PrimaryButton>
        </>
      }
    >
      <form id={formId} onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-[1fr_auto] gap-3">
          <div>
            <label htmlFor={`${formId}-day`} className="field-label">{t.stop.day}</label>
            <select id={`${formId}-day`} className="field-input" value={date} onChange={(e) => setDate(e.target.value)} data-autofocus>
              {days.map((d) => (
                <option key={d.date} value={d.date}>
                  {t.day.label(d.index + 1)} – {formatDayLong(d.date)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${formId}-time`} className="field-label">{t.stop.time}</label>
            <input id={`${formId}-time`} type="time" className="field-input w-32" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
        </div>

        <div>
          <PlaceSearch
            value={place}
            invalid={placeError}
            onChange={(v) => {
              setPlace(v);
              if (v) setPlaceError(false);
            }}
          />
          {placeError && <p role="alert" className="mt-1 text-sm text-red-600">{t.stop.placeRequired}</p>}
        </div>

        <div className="grid grid-cols-[1fr_auto] gap-3">
          <div>
            <label htmlFor={`${formId}-price`} className="field-label">{t.stop.price}</label>
            <input
              id={`${formId}-price`}
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              className="field-input"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0.00"
            />
          </div>
          <div>
            <label htmlFor={`${formId}-currency`} className="field-label">{t.stop.currency}</label>
            <select id={`${formId}-currency`} className="field-input w-28" value={currency} onChange={(e) => setCurrency(e.target.value)}>
              {currencies.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor={`${formId}-desc`} className="field-label">{t.stop.description}</label>
          <textarea
            id={`${formId}-desc`}
            className="field-input min-h-[72px]"
            maxLength={500}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t.stop.descriptionPlaceholder}
          />
        </div>
      </form>
    </Modal>
  );
}
