/**
 * Shared animation config for the landing page (motion/react).
 * Calm and quick: 0.3–0.8 s, ease-out, small distances (8–24 px).
 * Only transform and opacity are animated.
 */
import type { Transition, Variants } from "motion/react";

export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const DURATION = {
  fast: 0.3,
  base: 0.5,
  slow: 0.8,
} as const;

export const DISTANCE = {
  hero: 16,
  reveal: 24,
  small: 8,
} as const;

/** Scroll reveals run once, when ~20% of the element is visible. */
export const VIEWPORT = { once: true, amount: 0.2 } as const;

export const transition = (duration: number = DURATION.base, delay = 0): Transition => ({
  duration,
  delay,
  ease: EASE_OUT,
});

/** Container that staggers its children. */
export const stagger = (step = 0.08, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: step, delayChildren } },
});

export const fadeUp = (distance: number = DISTANCE.reveal, duration: number = DURATION.base): Variants => ({
  hidden: { opacity: 0, y: distance },
  show: { opacity: 1, y: 0, transition: transition(duration) },
});

export const fadeSide = (side: "left" | "right", distance: number = DISTANCE.reveal): Variants => ({
  hidden: { opacity: 0, x: side === "left" ? -distance : distance },
  show: { opacity: 1, x: 0, transition: transition(DURATION.slow) },
});

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: transition(DURATION.base) },
};

/** Hero */
export const HERO = {
  textStagger: 0.08,
  shotDelay: 0.25,
  phoneDelay: 0.45, // desktop shot + 0.2 s
  slideMs: 7000,
  crossfade: 1.5,
  kenBurnsScale: 1.06,
  routeDraw: 1.5,
  /** Background parallax: px moved over the first `range` px of scroll. */
  photoParallax: { range: 900, offset: 140 },
  /** Hero mockup demo: a stop slides in, the day total ticks up. */
  demoDelay: 1.6,
} as const;

/** Scroll-linked parallax for screenshots (max offset in px). */
export const PARALLAX_MAX = 24;

/** Device frame hover (desktop only). */
export const HOVER_LIFT = { y: -4, transition: transition(DURATION.fast) } as const;

/** Map mockup pins */
export const PIN_DROP: Transition = { type: "spring", stiffness: 420, damping: 18, mass: 0.6 };
export const PIN_STAGGER = 0.07;

/** Final CTA background gradient loop (seconds). */
export const CTA_GRADIENT_LOOP = 15;
