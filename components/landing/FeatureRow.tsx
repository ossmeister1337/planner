"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { VIEWPORT, fadeSide, stagger } from "@/lib/motion";
import { Parallax } from "./Parallax";

interface FeatureRowProps {
  eyebrow: string;
  title: string;
  text: string;
  bullets: readonly string[];
  media: ReactNode;
  /** Media on the left (desktop). */
  reverse?: boolean;
}

/** Text and screenshot side by side; each slides in from its own side. */
export function FeatureRow({ eyebrow, title, text, bullets, media, reverse = false }: FeatureRowProps) {
  const textSide = reverse ? "right" : "left";
  const mediaSide = reverse ? "left" : "right";
  return (
    <motion.div
      className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      variants={stagger(0.1)}
    >
      <motion.div variants={fadeSide(textSide)} className={reverse ? "lg:order-2" : ""}>
        <p className="text-sm font-semibold uppercase tracking-wider text-accent-700">{eyebrow}</p>
        <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h3>
        <p className="mt-4 text-lg leading-relaxed text-slate-600">{text}</p>
        <ul className="mt-6 space-y-3">
          {bullets.map((b) => (
            <li key={b} className="flex gap-3 text-slate-800">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-50 text-accent-700" aria-hidden="true">
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor">
                  <path d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" />
                </svg>
              </span>
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </motion.div>
      <motion.div variants={fadeSide(mediaSide)} className={reverse ? "lg:order-1" : ""}>
        <Parallax>{media}</Parallax>
      </motion.div>
    </motion.div>
  );
}
