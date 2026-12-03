"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

const RICH_QUERY = "(hover: hover) and (pointer: fine) and (min-width: 1024px)";

/**
 * `reduce`: the visitor prefers reduced motion.
 * `rich`: parallax and hover effects are allowed (desktop, fine pointer, no reduced motion).
 */
export function useMotionPrefs() {
  const reduce = Boolean(useReducedMotion());
  const [fine, setFine] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(RICH_QUERY);
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return { reduce, rich: fine && !reduce };
}
