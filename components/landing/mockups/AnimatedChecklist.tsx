"use client";

import { motion } from "motion/react";
import { useId, useState } from "react";
import { t } from "@/lib/i18n";
import { EASE_OUT } from "@/lib/motion";

interface AnimatedChecklistProps {
  title: string;
  items: Array<{ id: string; text: string; is_done: boolean }>;
  /** Visitors can tick items (local state only). */
  interactive?: boolean;
  subtitle?: string;
}

/**
 * Landing-page checklist in the app's style: the checkmark draws in and the
 * text gets an animated strike-through. Nothing is saved.
 */
export function AnimatedChecklist({ title, items: initial, interactive = false, subtitle }: AnimatedChecklistProps) {
  const [items, setItems] = useState(initial);
  const titleId = useId();
  const done = items.filter((i) => i.is_done).length;

  return (
    <section aria-labelledby={titleId} className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-soft sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 id={titleId} className="font-semibold">{title}</h3>
          {subtitle && <p className="truncate text-xs text-slate-500">{subtitle}</p>}
        </div>
        <span className="shrink-0 text-xs text-slate-500" aria-live="polite">{t.checklist.progress(done, items.length)}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
        <motion.div
          className="h-full origin-left rounded-full bg-accent-500"
          initial={false}
          animate={{ scaleX: items.length ? done / items.length : 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
        />
      </div>
      <ul className="mt-3 space-y-1">
        {items.map((item) => (
          <li key={item.id}>
            <label className={`flex items-center gap-3 rounded-lg px-1 py-1.5 ${interactive ? "cursor-pointer hover:bg-slate-50" : ""}`}>
              <input
                type="checkbox"
                className="peer sr-only"
                checked={item.is_done}
                disabled={!interactive}
                onChange={(e) => setItems((list) => list.map((i) => (i.id === item.id ? { ...i, is_done: e.target.checked } : i)))}
              />
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors duration-300 peer-focus-visible:ring-2 peer-focus-visible:ring-accent-500 peer-focus-visible:ring-offset-2 ${
                  item.is_done ? "border-accent-600 bg-accent-600" : "border-slate-300 bg-white"
                }`}
                aria-hidden="true"
              >
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none">
                  <motion.path
                    d="M3.5 8.5l3 3 6-7"
                    stroke="#fff"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={false}
                    animate={{ pathLength: item.is_done ? 1 : 0, opacity: item.is_done ? 1 : 0 }}
                    transition={{ duration: 0.35, ease: EASE_OUT }}
                  />
                </svg>
              </span>
              <span className={`relative text-sm transition-colors duration-300 ${item.is_done ? "text-slate-400" : "text-slate-800"}`}>
                {item.text}
                <motion.span
                  aria-hidden="true"
                  className="absolute left-0 right-0 top-1/2 h-px origin-left bg-slate-400"
                  initial={false}
                  animate={{ scaleX: item.is_done ? 1 : 0 }}
                  transition={{ duration: 0.35, ease: EASE_OUT, delay: item.is_done ? 0.1 : 0 }}
                />
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
