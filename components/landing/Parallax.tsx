"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import { PARALLAX_MAX } from "@/lib/motion";
import { useMotionPrefs } from "./useMotionPrefs";

/** Slow scroll-linked drift (±PARALLAX_MAX px). Off on touch, small screens and reduced motion. */
export function Parallax({ children, className, amount = PARALLAX_MAX }: { children: ReactNode; className?: string; amount?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { rich } = useMotionPrefs();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [amount, -amount]);
  return (
    <motion.div ref={ref} className={className} style={rich ? { y } : undefined}>
      {children}
    </motion.div>
  );
}
