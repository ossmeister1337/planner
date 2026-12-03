import { t } from "@/lib/i18n";
import { RevealGroup, RevealItem } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const A = t.landing.audience;

// Simple people icons: one, two, group, family.
const ICONS = [
  <g key="1"><circle cx="12" cy="8" r="3.5" /><path d="M5 20c0-3.9 3.1-6.5 7-6.5s7 2.6 7 6.5" /></g>,
  <g key="2"><circle cx="9" cy="8.5" r="3" /><circle cx="16" cy="9" r="2.6" /><path d="M3 20c0-3.4 2.7-5.8 6-5.8s6 2.4 6 5.8M14.5 14.3c3.4-.5 6.5 1.6 6.5 5.7" /></g>,
  <g key="3"><circle cx="12" cy="7.5" r="2.8" /><circle cx="5.5" cy="10" r="2.2" /><circle cx="18.5" cy="10" r="2.2" /><path d="M7 20c0-3 2.2-5.2 5-5.2s5 2.2 5 5.2M1.8 19c0-2.4 1.6-4.1 3.7-4.1M22.2 19c0-2.4-1.6-4.1-3.7-4.1" /></g>,
  <g key="4"><circle cx="8" cy="7" r="2.8" /><circle cx="16" cy="7" r="2.8" /><circle cx="12" cy="13.5" r="2" /><path d="M2.5 20c0-3.6 2.4-6.3 5.5-6.3M21.5 20c0-3.6-2.4-6.3-5.5-6.3M8.5 20.5c0-2.2 1.6-3.7 3.5-3.7s3.5 1.5 3.5 3.7" /></g>,
];

export function Audience() {
  return (
    <section aria-labelledby="audience-title" className="py-16 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <SectionHeading id="audience-title" eyebrow={A.eyebrow} title={A.title} />
        <RevealGroup as="ul" className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {A.items.map((item, i) => (
            <RevealItem as="li" key={item.title} className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-soft">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-50 text-accent-700" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  {ICONS[i]}
                </svg>
              </span>
              <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-slate-600">{item.text}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
