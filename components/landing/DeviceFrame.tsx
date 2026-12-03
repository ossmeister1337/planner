"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { t } from "@/lib/i18n";
import { HOVER_LIFT } from "@/lib/motion";
import { useMotionPrefs } from "./useMotionPrefs";

/**
 * Phone corners scale with the phone's width, so a small phone on mobile isn't
 * a pill. "horizontal% / vertical%" keeps the corners circular on a 390×844 screen
 * (≈ 9% of the width ≈ 4.2% of the height).
 */
const PHONE_RADIUS = {
  outer: { borderRadius: "9% / 4.2%" },
  inner: { borderRadius: "7.4% / 3.4%" },
} as const;

interface DeviceFrameProps {
  variant: "browser" | "phone";
  children: ReactNode;
  className?: string;
  /**
   * For live mockups: the frame becomes a single image for assistive tech
   * (role="img" + label) and its contents are inert.
   */
  mockLabel?: string;
}

/** Browser window or phone around a screenshot/mockup. Lifts 4px on hover (desktop only). */
export function DeviceFrame({ variant, children, className = "", mockLabel }: DeviceFrameProps) {
  const { rich } = useMotionPrefs();
  const content = mockLabel ? (
    <div inert aria-hidden="true">
      {children}
    </div>
  ) : (
    children
  );

  return (
    <motion.div
      className={`group relative ${className}`}
      whileHover={rich ? HOVER_LIFT : undefined}
      role={mockLabel ? "img" : undefined}
      aria-label={mockLabel}
    >
      {/* Deeper shadow fades in on hover (opacity only). */}
      <div
        className={`pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${
          variant === "phone" ? "" : "rounded-2xl"
        } shadow-[0_30px_80px_-20px_rgba(15,23,42,0.45)]`}
        style={variant === "phone" ? PHONE_RADIUS.outer : undefined}
        aria-hidden="true"
      />
      {variant === "browser" ? (
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_20px_60px_-24px_rgba(15,23,42,0.35)]">
          <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-100/90 px-3 py-2 sm:px-4 sm:py-2.5" aria-hidden="true">
            <span className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            </span>
            <span className="mx-auto hidden w-full max-w-xs truncate rounded-md bg-white px-3 py-1 text-center text-[11px] text-slate-500 sm:block">
              {t.landing.frame.browserUrl}
            </span>
            <span className="w-10" />
          </div>
          {content}
        </div>
      ) : (
        <div className="relative bg-slate-900 p-[2%] shadow-[0_20px_60px_-24px_rgba(15,23,42,0.5)] ring-1 ring-slate-700" style={PHONE_RADIUS.outer}>
          <div className="relative overflow-hidden bg-white" style={PHONE_RADIUS.inner}>
            <span className="absolute left-1/2 top-[1.1%] z-10 aspect-[5/1] w-[24%] -translate-x-1/2 rounded-full bg-slate-900" aria-hidden="true" />
            {content}
          </div>
        </div>
      )}
    </motion.div>
  );
}
