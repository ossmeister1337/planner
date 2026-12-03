"use client";

import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { HERO } from "@/lib/motion";
import alfama from "@/public/images/hero/lisbon-alfama-rooftops.webp";
import tram from "@/public/images/hero/lisbon-tram.webp";
import cabo from "@/public/images/hero/cabo-da-roca.webp";
import pena from "@/public/images/hero/sintra-pena-palace.webp";
import { useMotionPrefs } from "./useMotionPrefs";

const PHOTOS = [tram, pena, alfama, cabo];

/**
 * Full-bleed hero photos: slow crossfade (7s each, 1.5s fade) with a subtle
 * Ken Burns zoom. Only the first photo is preloaded; the rest mount after the
 * page has loaded. Reduced motion → one static photo.
 */
export function HeroBackground() {
  const { reduce, rich } = useMotionPrefs();
  // The previous photo stays fully visible underneath while the next one fades in on top.
  const [slide, setSlide] = useState<{ index: number; prev: number | null }>({ index: 0, prev: null });
  const [loadRest, setLoadRest] = useState(false);
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, HERO.photoParallax.range], [0, HERO.photoParallax.offset], { clamp: true });

  // Load the other photos only after first paint / window load.
  useEffect(() => {
    if (reduce) return;
    const start = () => setLoadRest(true);
    if (document.readyState === "complete") {
      const id = window.setTimeout(start, 600);
      return () => window.clearTimeout(id);
    }
    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, [reduce]);

  useEffect(() => {
    if (reduce || !loadRest) return;
    const id = window.setInterval(
      () => setSlide(({ index }) => ({ index: (index + 1) % PHOTOS.length, prev: index })),
      HERO.slideMs,
    );
    return () => window.clearInterval(id);
  }, [reduce, loadRest]);

  const zoomSeconds = HERO.slideMs / 1000 + HERO.crossfade;

  return (
    <motion.div className="absolute inset-0 -z-10" style={rich ? { y } : undefined} aria-hidden="true">
      {PHOTOS.map((photo, i) => {
        if (i > 0 && (!loadRest || reduce)) return null;
        const active = i === slide.index;
        const below = i === slide.prev;
        return (
          <motion.div
            key={photo.src}
            className="absolute inset-0 overflow-hidden"
            style={{ zIndex: active ? 2 : below ? 1 : 0 }}
            initial={false}
            animate={{ opacity: active || below ? 1 : 0 }}
            transition={{ duration: active ? HERO.crossfade : 0, ease: "easeInOut" }}
          >
            <motion.div
              className="absolute inset-0"
              initial={false}
              animate={{ scale: active && !reduce ? HERO.kenBurnsScale : 1 }}
              transition={active ? { duration: zoomSeconds, ease: "linear" } : { duration: 0, delay: HERO.crossfade }}
            >
              <Image
                src={photo}
                alt=""
                fill
                priority={i === 0}
                fetchPriority={i === 0 ? "high" : "low"}
                placeholder="blur"
                sizes="100vw"
                quality={70}
                className="object-cover"
              />
            </motion.div>
          </motion.div>
        );
      })}
      {/* Contrast: dark → transparent from the left and from the bottom, plus a base tint for mobile. */}
      <div className="absolute inset-0 z-[3] bg-slate-950/35 lg:bg-slate-950/20" />
      <div className="absolute inset-0 z-[3] bg-gradient-to-r from-slate-950/85 via-slate-950/50 to-slate-950/5" />
      <div className="absolute inset-0 z-[3] bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-slate-950/30" />
    </motion.div>
  );
}
