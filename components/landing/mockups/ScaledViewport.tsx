"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Renders children at a fixed "virtual" screen size (e.g. 1200×750) and scales
 * it down to the available width – like a screenshot, but live. The box keeps
 * its aspect ratio from the first paint, so nothing shifts.
 */
export function ScaledViewport({ width, height, children, className = "" }: { width: number; height: number; children: ReactNode; className?: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  const inner: CSSProperties & Record<"--nav-h" | "--tabs-h", string> = {
    width,
    height,
    transform: `scale(${scale ?? 1})`,
    transformOrigin: "top left",
    opacity: scale == null ? 0 : 1,
    transition: "opacity 300ms ease-out",
    "--nav-h": "0px",
    "--tabs-h": "0px",
  };

  return (
    <div ref={outer} className={`relative w-full overflow-hidden ${className}`} style={{ aspectRatio: `${width} / ${height}` }}>
      <div className="absolute left-0 top-0 overflow-hidden bg-slate-50 text-slate-900" style={inner}>
        {children}
      </div>
    </div>
  );
}
