import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Audience } from "@/components/landing/Audience";
import { DemoTabs } from "@/components/landing/DemoTabs";
import { DeviceFrame } from "@/components/landing/DeviceFrame";
import { Faq } from "@/components/landing/Faq";
import { FeatureRow } from "@/components/landing/FeatureRow";
import { FinalCta } from "@/components/landing/FinalCta";
import { Footer } from "@/components/landing/Footer";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { MobileShowcase } from "@/components/landing/MobileShowcase";
import {
  CostsDesktopMock,
  HeroTimelineMock,
  MapDesktopMock,
  PhoneMapMock,
  ShareDesktopMock,
  StopDesktopMock,
  TimelineDesktopMock,
} from "@/components/landing/mockups/Mockups";
import { ScaledViewport } from "@/components/landing/mockups/ScaledViewport";
import { DESKTOP } from "@/components/landing/mockups/sizes";
import { ProblemStrip } from "@/components/landing/ProblemStrip";
import { MotionProvider } from "@/components/landing/Reveal";
import { Roadmap } from "@/components/landing/Roadmap";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { Shot, type ShotName } from "@/components/landing/Shot";
import { getCurrentUser } from "@/lib/auth/session";
import { demoBundle, demoStartDate } from "@/lib/demo";
import { t } from "@/lib/i18n";
import type { TripBundle } from "@/lib/types";

const L = t.landing;

export const metadata: Metadata = {
  title: { absolute: L.meta.title },
  description: L.meta.description,
  alternates: { canonical: "/" },
  openGraph: { title: L.meta.title, description: L.meta.description, url: "/" },
  twitter: { card: "summary_large_image", title: L.meta.title, description: L.meta.description },
};

const FEATURE_SHOTS: Array<{ name: ShotName; Mock: (p: { bundle: TripBundle }) => React.ReactNode }> = [
  { name: "timeline-desktop", Mock: TimelineDesktopMock },
  { name: "map-desktop", Mock: MapDesktopMock },
  { name: "stop-expanded-desktop", Mock: StopDesktopMock },
  { name: "costs-desktop", Mock: CostsDesktopMock },
  { name: "share-desktop", Mock: ShareDesktopMock },
];

/** Marketing homepage. Signed-in visitors go straight to their trips. */
export default async function LandingPage() {
  if (await getCurrentUser()) redirect("/trips");
  const bundle = demoBundle(demoStartDate());

  return (
    <MotionProvider>
      <LandingHeader />
      <main id="main">
        <Hero
          desktop={
            <DeviceFrame variant="browser" mockLabel={L.hero.shotDesktop}>
              <ScaledViewport width={DESKTOP.width} height={DESKTOP.height}>
                <HeroTimelineMock bundle={bundle} />
              </ScaledViewport>
            </DeviceFrame>
          }
          phone={<Shot name="map-mobile" frame="phone" alt={L.hero.shotPhone} mock={<PhoneMapMock bundle={bundle} scope="m-hero-phone" />} />}
        />

        <ProblemStrip />

        <section id="funktsioonid" aria-labelledby="features-title" className="scroll-mt-16 py-16 lg:py-24">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <SectionHeading id="features-title" eyebrow={L.features.eyebrow} title={L.features.title} subtitle={L.features.subtitle} />
            <div className="mt-16 space-y-20 lg:mt-20 lg:space-y-28">
              {L.features.rows.map((row, i) => {
                const { name, Mock } = FEATURE_SHOTS[i];
                return (
                  <FeatureRow
                    key={row.title}
                    eyebrow={row.eyebrow}
                    title={row.title}
                    text={row.text}
                    bullets={row.bullets}
                    reverse={i % 2 === 1}
                    media={<Shot name={name} frame="browser" alt={row.alt} mock={<Mock bundle={bundle} />} />}
                  />
                );
              })}
            </div>
          </div>
        </section>

        <HowItWorks />

        <section id="demo" aria-labelledby="demo-title" className="scroll-mt-16 py-16 lg:py-24">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <SectionHeading id="demo-title" eyebrow={L.demo.eyebrow} title={L.demo.title} subtitle={L.demo.subtitle} />
            <DemoTabs bundle={bundle} />
          </div>
        </section>

        <Audience />
        <MobileShowcase bundle={bundle} />
        <Roadmap />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </MotionProvider>
  );
}
