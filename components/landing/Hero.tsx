"use client";

import { motion, useScroll, useTransform } from "motion/react";
import type { ReactNode } from "react";
import { t } from "@/lib/i18n";
import { DISTANCE, DURATION, EASE_OUT, HERO, PARALLAX_MAX, fadeUp, stagger, transition } from "@/lib/motion";
import { CtaLink } from "./CtaLink";
import { HeroBackground } from "./HeroBackground";
import { useMotionPrefs } from "./useMotionPrefs";

const H = t.landing.hero;

interface HeroProps {
  /** Browser-framed product shot (live timeline mockup). */
  desktop: ReactNode;
  /** Phone-framed product shot. */
  phone: ReactNode;
}

export function Hero({ desktop, phone }: HeroProps) {
  const { rich } = useMotionPrefs();
  const { scrollY } = useScroll();
  const shotsY = useTransform(scrollY, [0, 700], [0, -PARALLAX_MAX], { clamp: true });
  const text = fadeUp(DISTANCE.hero, DURATION.slow);

  return (
    <section aria-labelledby="hero-title" className="relative isolate flex min-h-[85svh] items-center overflow-hidden text-white lg:min-h-svh">
      <HeroBackground />
      <RouteLine />

      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-12 px-4 pb-16 pt-28 sm:px-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10 lg:pb-24 lg:pt-32">
        <motion.div initial="hidden" animate="show" variants={stagger(HERO.textStagger, 0.1)} className="max-w-xl">
          <motion.p variants={text} className="text-sm font-semibold uppercase tracking-wider text-accent-200 [text-shadow:0_1px_8px_rgba(0,0,0,0.35)]">
            {H.eyebrow}
          </motion.p>
          <motion.h1
            id="hero-title"
            variants={text}
            className="mt-4 text-[2.6rem] font-bold leading-[1.05] tracking-tight [text-shadow:0_2px_24px_rgba(0,0,0,0.35)] sm:text-6xl lg:text-[4.25rem]"
          >
            {H.title}
          </motion.h1>
          <motion.p variants={text} className="mt-5 text-lg leading-relaxed text-white/90 [text-shadow:0_1px_12px_rgba(0,0,0,0.4)] sm:text-xl">
            {H.subtitle}
          </motion.p>
          <motion.div variants={text} className="mt-8 flex flex-wrap gap-3">
            <CtaLink href="/login?mode=signup" size="lg" arrow>
              {H.cta}
            </CtaLink>
            <CtaLink href="#demo" variant="ghost" size="lg">
              {H.secondary}
            </CtaLink>
          </motion.div>
          <motion.ul variants={text} className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/85">
            {H.trust.map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <svg viewBox="0 0 20 20" className="h-4 w-4 text-accent-300" fill="currentColor" aria-hidden="true">
                  <path d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" />
                </svg>
                {item}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        <motion.div className="relative pb-10 pr-6 sm:pr-14 lg:pb-12 lg:pr-0" style={rich ? { y: shotsY } : undefined}>
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={transition(DURATION.slow, HERO.shotDelay)}
            className="lg:-mr-12 xl:-mr-20"
          >
            {desktop}
          </motion.div>
          <motion.div
            className="absolute -bottom-2 right-0 w-[30%] max-w-[210px] sm:w-[27%] lg:-bottom-6 lg:-right-6 xl:-right-10"
            initial={{ opacity: 0, x: 24, rotate: 4 }}
            animate={{ opacity: 1, x: 0, rotate: 2 }}
            transition={{ duration: DURATION.slow, delay: HERO.phoneDelay, ease: EASE_OUT }}
          >
            {phone}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

/** Faint dotted route that draws itself once, then a pin drops onto its end. */
function RouteLine() {
  const d = "M8 150 C 80 150, 90 60, 170 70 S 280 120, 330 34";
  return (
    <svg
      viewBox="0 0 360 180"
      className="pointer-events-none absolute right-[4%] top-20 -z-0 hidden w-[340px] text-white/55 lg:block xl:right-[10%]"
      aria-hidden="true"
    >
      <defs>
        <mask id="route-reveal">
          <motion.path
            d={d}
            fill="none"
            stroke="#fff"
            strokeWidth="6"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: HERO.routeDraw, delay: 0.6, ease: "easeInOut" }}
          />
        </mask>
      </defs>
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="0.5 9" mask="url(#route-reveal)" />
      <circle cx="8" cy="150" r="4" fill="currentColor" />
      <motion.g
        initial={{ opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 14, delay: 0.6 + HERO.routeDraw }}
      >
        <path d="M330 34c-7 0-12 5.2-12 11.6 0 8.4 12 19.4 12 19.4s12-11 12-19.4C342 39.2 337 34 330 34Z" transform="translate(0 -31)" fill="#27c2ab" />
        <circle cx="330" cy="15" r="4.2" fill="#fff" />
      </motion.g>
    </svg>
  );
}
