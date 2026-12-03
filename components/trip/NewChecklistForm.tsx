"use client";

import { useId, useState, type FormEvent } from "react";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { t } from "@/lib/i18n";
import { useTrip } from "./TripContext";

export function NewChecklistForm({ stopId }: { stopId: string | null }) {
  const { actions } = useTrip();
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const id = useId();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    const ok = await actions.createChecklist(title, stopId);
    setBusy(false);
    if (ok) setTitle("");
  }

  return (
    <form onSubmit={onSubmit} className="flex gap-2">
      <label htmlFor={id} className="sr-only">{t.checklist.new}</label>
      <input
        id={id}
        className="field-input !py-2 text-sm"
        placeholder={t.checklist.newPlaceholder}
        value={title}
        maxLength={120}
        onChange={(e) => setTitle(e.target.value)}
      />
      <PrimaryButton type="submit" size="sm" variant="secondary" loading={busy} disabled={!title.trim()} className="shrink-0">
        + {t.checklist.create}
      </PrimaryButton>
    </form>
  );
}
