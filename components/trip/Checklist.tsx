"use client";

import { useId, useState, type FormEvent } from "react";
import { Card } from "@/components/ui/Card";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { t } from "@/lib/i18n";
import type { Checklist as ChecklistT, ChecklistItem } from "@/lib/types";
import { useTrip } from "./TripContext";

/** A list of checkable items with add, delete and reorder. */
export function Checklist({ checklist, items, compact = false }: { checklist: ChecklistT; items: ChecklistItem[]; compact?: boolean }) {
  const { capabilities, actions, pending } = useTrip();
  const [text, setText] = useState("");
  const [adding, setAdding] = useState(false);
  const inputId = useId();
  const titleId = useId();
  const done = items.filter((i) => i.is_done).length;
  const canEdit = capabilities.canEdit;

  async function onAdd(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setAdding(true);
    const ok = await actions.addItem(checklist.id, text);
    setAdding(false);
    if (ok) setText("");
  }

  return (
    <Card as="section" aria-labelledby={titleId} className={compact ? "!p-3 !shadow-none bg-slate-50" : ""}>
      <div className="flex items-center justify-between gap-2">
        <h3 id={titleId} className="font-semibold">{checklist.title}</h3>
        <div className="flex items-center gap-1">
          <span className="text-xs text-slate-500">{t.checklist.progress(done, items.length)}</span>
          {canEdit && (
            <button
              type="button"
              className="focus-ring rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
              aria-label={`${t.checklist.deleteList}: ${checklist.title}`}
              onClick={() => window.confirm(t.checklist.deleteListConfirm) && actions.deleteChecklist(checklist.id)}
            >
              <TrashIcon />
            </button>
          )}
        </div>
      </div>
      {items.length > 0 && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
          <div className="h-full rounded-full bg-accent-500 transition-all" style={{ width: `${(done / items.length) * 100}%` }} />
        </div>
      )}

      <ul className="mt-3 space-y-1">
        {items.map((item, i) => (
          <li key={item.id} className="group flex items-center gap-2 rounded-lg px-1 py-1 hover:bg-slate-100/70">
            <input
              id={`item-${item.id}`}
              type="checkbox"
              checked={item.is_done}
              disabled={!canEdit}
              onChange={(e) => actions.toggleItem(item.id, e.target.checked)}
              className="h-5 w-5 shrink-0 rounded border-slate-300 accent-accent-600"
            />
            <label htmlFor={`item-${item.id}`} className={`min-w-0 flex-1 break-words text-sm ${item.is_done ? "text-slate-400 line-through" : "text-slate-800"}`}>
              {item.text}
            </label>
            {canEdit && (
              <span className="flex shrink-0 items-center opacity-100 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                <IconButton label={`${t.checklist.moveUp}: ${item.text}`} disabled={i === 0 || pending} onClick={() => actions.moveItem(item.id, "up")}>↑</IconButton>
                <IconButton label={`${t.checklist.moveDown}: ${item.text}`} disabled={i === items.length - 1 || pending} onClick={() => actions.moveItem(item.id, "down")}>↓</IconButton>
                <IconButton label={`${t.checklist.deleteItem}: ${item.text}`} onClick={() => actions.deleteItem(item.id)} danger>
                  <TrashIcon />
                </IconButton>
              </span>
            )}
          </li>
        ))}
        {items.length === 0 && <li className="px-1 text-sm text-slate-400">{t.checklist.emptyItems}</li>}
      </ul>

      {canEdit && (
        <form onSubmit={onAdd} className="mt-3 flex gap-2">
          <label htmlFor={inputId} className="sr-only">{t.checklist.itemPlaceholder}</label>
          <input
            id={inputId}
            className="field-input !py-2 text-sm"
            placeholder={t.checklist.itemPlaceholder}
            value={text}
            maxLength={300}
            onChange={(e) => setText(e.target.value)}
          />
          <PrimaryButton type="submit" size="sm" loading={adding} disabled={!text.trim()}>
            {t.checklist.addItem}
          </PrimaryButton>
        </form>
      )}
    </Card>
  );
}

function IconButton({ label, onClick, disabled, danger, children }: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`focus-ring flex h-8 w-8 items-center justify-center rounded-lg text-sm text-slate-500 disabled:opacity-30 ${
        danger ? "hover:bg-red-50 hover:text-red-600" : "hover:bg-slate-200"
      }`}
    >
      {children}
    </button>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M8 2a1 1 0 0 0-1 1v1H4a1 1 0 0 0 0 2h.1l.8 10.1A2 2 0 0 0 6.9 18h6.2a2 2 0 0 0 2-1.9L15.9 6h.1a1 1 0 1 0 0-2h-3V3a1 1 0 0 0-1-1H8Zm1 2h2V4H9Zm-2.9 2h7.8l-.8 10H6.9L6.1 6Z" />
    </svg>
  );
}
