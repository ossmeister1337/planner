"use client";

import { useId, useState } from "react";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { t } from "@/lib/i18n";
import type { Stop } from "@/lib/types";
import { Markdown } from "./Markdown";
import { useTrip } from "./TripContext";

/** Long markdown notes for a stop (booking info, directions, tips). */
export function NotesEditor({ stop }: { stop: Stop }) {
  const { capabilities, actions } = useTrip();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(stop.notes ?? "");
  const [saving, setSaving] = useState(false);
  const id = useId();

  if (editing) {
    return (
      <div>
        <label htmlFor={id} className="field-label">{t.stop.notes}</label>
        <textarea
          id={id}
          className="field-input min-h-[140px] font-mono text-sm"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={20000}
          aria-describedby={`${id}-hint`}
          autoFocus
        />
        <p id={`${id}-hint`} className="mt-1 text-xs text-slate-500">{t.stop.notesHint}</p>
        <div className="mt-2 flex gap-2">
          <PrimaryButton
            size="sm"
            loading={saving}
            onClick={async () => {
              setSaving(true);
              const ok = await actions.saveNotes(stop.id, draft);
              setSaving(false);
              if (ok) setEditing(false);
            }}
          >
            {t.stop.save}
          </PrimaryButton>
          <PrimaryButton
            size="sm"
            variant="secondary"
            onClick={() => {
              setDraft(stop.notes ?? "");
              setEditing(false);
            }}
          >
            {t.stop.cancel}
          </PrimaryButton>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t.stop.notes}</h4>
        {capabilities.canEdit && (
          <PrimaryButton
            size="sm"
            variant="ghost"
            onClick={() => {
              setDraft(stop.notes ?? "");
              setEditing(true);
            }}
          >
            {stop.notes ? t.stop.editNotes : t.stop.addNotes}
          </PrimaryButton>
        )}
      </div>
      {stop.notes ? <Markdown>{stop.notes}</Markdown> : <p className="text-sm text-slate-400">{t.stop.notesEmpty}</p>}
    </div>
  );
}
