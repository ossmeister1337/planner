import { t } from "@/lib/i18n";
import { RevealGroup, RevealItem } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const R = t.landing.roadmap;

export function Roadmap() {
  return (
    <section aria-labelledby="roadmap-title" className="bg-white py-16 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <SectionHeading id="roadmap-title" eyebrow={R.eyebrow} title={R.title} subtitle={R.subtitle} />
        <RevealGroup as="ul" className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {R.items.map((item) => (
            <RevealItem as="li" key={item.title} className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-5">
              <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">{R.badge}</span>
              <h3 className="mt-3 font-semibold text-slate-800">{item.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{item.text}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
