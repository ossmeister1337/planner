"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { t } from "@/lib/i18n";
import { DURATION, EASE_OUT } from "@/lib/motion";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const F = t.landing.faq;

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const baseId = useId();

  return (
    <section id="kkk" aria-labelledby="faq-title" className="scroll-mt-16 py-16 lg:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <SectionHeading id="faq-title" eyebrow={F.eyebrow} title={F.title} />
        <Reveal className="mt-10 divide-y divide-slate-200 rounded-2xl border border-slate-200/70 bg-white shadow-soft">
          {F.items.map((item, i) => {
            const isOpen = open === i;
            const btnId = `${baseId}-q${i}`;
            const panelId = `${baseId}-a${i}`;
            return (
              <div key={item.q}>
                <h3>
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="focus-ring flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left font-semibold text-slate-900 hover:bg-slate-50 sm:px-6 sm:py-5"
                  >
                    {item.q}
                    <motion.svg
                      viewBox="0 0 20 20"
                      className="h-5 w-5 shrink-0 text-slate-400"
                      fill="currentColor"
                      aria-hidden="true"
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: DURATION.fast, ease: EASE_OUT }}
                    >
                      <path d="M5.2 7.2a1 1 0 0 1 1.4 0L10 10.6l3.4-3.4a1 1 0 1 1 1.4 1.4l-4.1 4.1a1 1 0 0 1-1.4 0L5.2 8.6a1 1 0 0 1 0-1.4Z" />
                    </motion.svg>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={btnId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: DURATION.fast, ease: EASE_OUT }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-5 leading-relaxed text-slate-600 sm:px-6">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
