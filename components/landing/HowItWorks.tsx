"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { dayColor } from "@/lib/days";
import { t } from "@/lib/i18n";
import { fadeUp, stagger, VIEWPORT } from "@/lib/motion";
import { SectionHeading } from "./SectionHeading";

const H = t.landing.how;

/** Three steps; the connecting line draws across as the section scrolls through. */
export function HowItWorks() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "center 45%"] });
  const line = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="kuidas" aria-labelledby="how-title" className="scroll-mt-16 bg-white py-16 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <SectionHeading id="how-title" eyebrow={H.eyebrow} title={H.title} />

        <motion.ol
          ref={ref}
          className="relative mt-14 grid gap-12 md:grid-cols-3 md:gap-8"
          initial="hidden"
          whileInView="show"
          viewport={VIEWPORT}
          variants={stagger(0.15)}
        >
          {/* Connecting line: vertical on mobile, horizontal on desktop. */}
          <span className="absolute bottom-6 left-6 top-6 w-px bg-slate-200 md:hidden" aria-hidden="true">
            <motion.span className="absolute inset-0 origin-top bg-accent-500" style={{ scaleY: line }} />
          </span>
          <span className="absolute left-[16.6%] right-[16.6%] top-6 hidden h-px bg-slate-200 md:block" aria-hidden="true">
            <motion.span className="absolute inset-0 origin-left bg-accent-500" style={{ scaleX: line }} />
          </span>

          {H.steps.map((step, i) => (
            <motion.li key={step.title} variants={fadeUp()} className="relative pl-16 md:pl-0 md:text-center">
              <motion.span
                variants={{ hidden: { opacity: 0, scale: 0.8 }, show: { opacity: 1, scale: 1, transition: { duration: 0.5 } } }}
                className="absolute left-0 top-0 flex h-12 w-12 items-center justify-center rounded-full bg-accent-600 text-lg font-bold text-white shadow-soft ring-8 ring-white md:relative md:mx-auto"
              >
                {i + 1}
              </motion.span>
              <h3 className="text-xl font-semibold md:mt-5">{step.title}</h3>
              <p className="mt-2 text-slate-600">{step.text}</p>
              <div className="mt-5 md:mx-auto md:max-w-xs" aria-hidden="true">
                {i === 0 && <SnippetTrip />}
                {i === 1 && <SnippetStop />}
                {i === 2 && <SnippetShare />}
              </div>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-left">
      <p className="text-[11px] font-medium text-slate-500">{label}</p>
      <p className="mt-0.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-900">{value}</p>
    </div>
  );
}

function SnippetTrip() {
  return (
    <div className="space-y-2 rounded-2xl border border-slate-200/70 bg-slate-50 p-4 shadow-soft">
      <Field label={t.trips.name} value={H.snippetTrip.name} />
      <Field label={t.trips.destination} value={H.snippetTrip.destination} />
      <div className="flex items-center justify-between rounded-lg bg-accent-50 px-2.5 py-1.5 text-sm font-medium text-accent-800">
        <span>{H.snippetTrip.datesLabel}</span>
        <span>{H.snippetTrip.dates}</span>
      </div>
    </div>
  );
}

function SnippetStop() {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-slate-50 p-4 text-left shadow-soft">
      <p className="flex items-center gap-2 rounded-lg border border-accent-500 bg-white px-2.5 py-1.5 text-sm ring-2 ring-accent-500/20">
        <svg viewBox="0 0 20 20" className="h-4 w-4 text-slate-400" fill="currentColor">
          <path d="M8.5 3a5.5 5.5 0 0 1 4.4 8.8l3.6 3.7a1 1 0 0 1-1.4 1.4l-3.7-3.6A5.5 5.5 0 1 1 8.5 3Zm0 2a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
        </svg>
        {H.snippetSearch}
        <span className="h-4 w-px bg-slate-700" />
      </p>
      <div className="mt-1.5 rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
        <p className="rounded-md bg-slate-100 px-2 py-1.5 text-sm">
          <span className="font-semibold">{H.snippetSearch}</span>
          {H.snippetResults[0].slice(H.snippetSearch.length)} <span className="text-xs text-slate-500">· {H.snippetResults[1]}</span>
        </p>
        <p className="px-2 py-1.5 text-sm text-slate-500">{H.snippetResults[2]}</p>
      </div>
      <div className="mt-2 flex gap-2 text-sm">
        <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 tabular-nums">09 : 30</span>
        <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5">20,00 €</span>
        <span className="ml-auto flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white" style={{ backgroundColor: dayColor(2) }}>
          1
        </span>
      </div>
    </div>
  );
}

function SnippetShare() {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-slate-50 p-4 text-left shadow-soft">
      <div className="flex items-center gap-2">
        <p className="min-w-0 flex-1 truncate rounded-lg bg-white px-2.5 py-1.5 font-mono text-xs text-slate-600 ring-1 ring-slate-200">
          tripline.app/share/Vb7kQ2xN9p…
        </p>
        <span className="shrink-0 rounded-lg bg-accent-600 px-2.5 py-1.5 text-xs font-semibold text-white">{t.share.copy}</span>
      </div>
      <p className="mt-2 text-xs font-medium text-accent-700">✓ {H.snippetLink}</p>
      <div className="mt-3 flex items-center">
        {["#0ea592", "#6366f1", "#f59e0b", "#ec4899"].map((c, i) => (
          <span key={c} className="-ml-1.5 flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white ring-2 ring-slate-50 first:ml-0" style={{ backgroundColor: c }}>
            {["M", "K", "L", "A"][i]}
          </span>
        ))}
        <span className="ml-3 text-xs text-slate-500">{t.share.view}</span>
      </div>
    </div>
  );
}
