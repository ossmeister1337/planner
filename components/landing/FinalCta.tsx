import Image from "next/image";
import { t } from "@/lib/i18n";
import sunset from "@/public/images/cta/lisbon-sunset.webp";
import { CtaLink } from "./CtaLink";
import { Reveal } from "./Reveal";

const C = t.landing.finalCta;

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="px-4 py-16 sm:px-6 lg:py-24">
      <div className="relative isolate mx-auto max-w-[1200px] overflow-hidden rounded-3xl bg-accent-800 px-6 py-16 text-center text-white sm:px-12 lg:py-20">
        <Image src={sunset} alt="" fill sizes="(min-width: 1200px) 1200px, 100vw" placeholder="blur" className="-z-20 object-cover opacity-30 mix-blend-luminosity" />
        {/* Very slow, low-contrast gradient drift (CSS, transform only). */}
        <div className="cta-drift absolute inset-y-0 left-0 -z-10 w-[200%] bg-[linear-gradient(110deg,rgba(16,71,65,0.88),rgba(11,106,96,0.84)_25%,rgba(14,85,78,0.86)_50%,rgba(11,106,96,0.84)_75%,rgba(16,71,65,0.88))]" aria-hidden="true" />
        <Reveal>
          <h2 id="cta-title" className="mx-auto max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">{C.title}</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-white/85">{C.text}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <CtaLink href="/login?mode=signup" variant="white" size="lg" arrow>
              {C.cta}
            </CtaLink>
            <CtaLink href="/demo" variant="ghost" size="lg">
              {C.secondary}
            </CtaLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
