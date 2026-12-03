"use client";

import { MotionConfig, motion, type Variants } from "motion/react";
import type { ReactNode } from "react";
import { VIEWPORT, fadeUp, stagger } from "@/lib/motion";

/** Wraps the landing page: transforms are dropped automatically for reduced-motion users. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

type Tag = "div" | "section" | "ul" | "li" | "ol" | "header" | "p";

interface RevealProps {
  children: ReactNode;
  className?: string;
  as?: Tag;
  variants?: Variants;
  delay?: number;
}

/** Fades in + slides up 24px once ~20% is in view. */
export function Reveal({ children, className, as = "div", variants = fadeUp(), delay = 0 }: RevealProps) {
  const M = motion[as];
  return (
    <M
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      transition={delay ? { delay } : undefined}
    >
      {children}
    </M>
  );
}

/** Container that cascades its RevealItem children. */
export function RevealGroup({ children, className, as = "div", step = 0.1 }: { children: ReactNode; className?: string; as?: Tag; step?: number }) {
  const M = motion[as];
  return (
    <M className={className} variants={stagger(step)} initial="hidden" whileInView="show" viewport={VIEWPORT}>
      {children}
    </M>
  );
}

export function RevealItem({ children, className, as = "div", variants = fadeUp() }: { children: ReactNode; className?: string; as?: Tag; variants?: Variants }) {
  const M = motion[as];
  return (
    <M className={className} variants={variants}>
      {children}
    </M>
  );
}
