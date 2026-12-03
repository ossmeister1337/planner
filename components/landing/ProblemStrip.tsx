import { t } from "@/lib/i18n";
import { RevealGroup, RevealItem } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const P = t.landing.problem;

const ICONS = [
  // Two apps / scattered notes
  <path key="a" d="M4 5.5A1.5 1.5 0 0 1 5.5 4h5A1.5 1.5 0 0 1 12 5.5v5a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 4 10.5v-5Zm8 8A1.5 1.5 0 0 1 13.5 12h5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5h-5a1.5 1.5 0 0 1-1.5-1.5v-5Z" />,
  // Photo
  <path key="b" d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-11Zm0 9 4.5-4.5 4 4 2.5-2.5 5 5M15.5 8.5h.01" />,
  // Chat
  <path key="c" d="M5 5.5A1.5 1.5 0 0 1 6.5 4h11A1.5 1.5 0 0 1 19 5.5v8a1.5 1.5 0 0 1-1.5 1.5H10l-4 4v-4h0.5A1.5 1.5 0 0 1 5 13.5v-8ZM9 9.5h.01M12 9.5h.01M15 9.5h.01" />,
];

export function ProblemStrip() {
  return (
    <section aria-labelledby="problem-title" className="bg-white py-16 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <SectionHeading id="problem-title" eyebrow={P.eyebrow} title={P.title} />
        <RevealGroup as="ul" className="mt-12 grid gap-5 md:grid-cols-3">
          {P.items.map((item, i) => (
            <RevealItem as="li" key={item.pain} className="rounded-2xl border border-slate-200/70 bg-slate-50 p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-slate-500 shadow-soft" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  {ICONS[i]}
                </svg>
              </span>
              <h3 className="mt-4 font-semibold text-slate-500 line-through decoration-slate-300 decoration-2">{item.pain}</h3>
              <p className="mt-3 flex gap-2.5 text-slate-800">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-600 text-white" aria-hidden="true">
                  <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="currentColor">
                    <path d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" />
                  </svg>
                </span>
                <span>{item.fix}</span>
              </p>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
