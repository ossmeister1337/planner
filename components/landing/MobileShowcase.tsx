import { t } from "@/lib/i18n";
import type { TripBundle } from "@/lib/types";
import { PhoneMapMock, PhoneTimelineMock } from "./mockups/Mockups";
import { Parallax } from "./Parallax";
import { Reveal, RevealGroup, RevealItem } from "./Reveal";
import { Shot } from "./Shot";

const M = t.landing.mobile;

export function MobileShowcase({ bundle }: { bundle: TripBundle }) {
  return (
    <section aria-labelledby="mobile-title" className="overflow-hidden bg-gradient-to-b from-accent-50/60 to-slate-50 py-16 lg:py-24">
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <p className="text-sm font-semibold uppercase tracking-wider text-accent-700">{M.eyebrow}</p>
          <h2 id="mobile-title" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{M.title}</h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">{M.text}</p>
          <ul className="mt-6 space-y-3">
            {M.bullets.map((b) => (
              <li key={b} className="flex gap-3 text-slate-800">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-accent-700 shadow-soft" aria-hidden="true">
                  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor">
                    <path d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" />
                  </svg>
                </span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </Reveal>
        <RevealGroup className="mx-auto grid w-full max-w-[560px] grid-cols-2 gap-4 sm:gap-8" step={0.12}>
          <RevealItem>
            <Parallax amount={16}>
              <Shot name="timeline-mobile" frame="phone" alt={M.altTimeline} mock={<PhoneTimelineMock bundle={bundle} />} />
            </Parallax>
          </RevealItem>
          <RevealItem className="mt-12">
            <Parallax amount={28}>
              <Shot name="map-mobile" frame="phone" alt={M.altMap} mock={<PhoneMapMock bundle={bundle} />} />
            </Parallax>
          </RevealItem>
        </RevealGroup>
      </div>
    </section>
  );
}
