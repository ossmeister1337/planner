"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { t } from "@/lib/i18n";
import { DURATION, EASE_OUT } from "@/lib/motion";
import { CtaLink } from "./CtaLink";

const L = t.landing.nav;
const LINKS = [
  { href: "#funktsioonid", label: L.features },
  { href: "#kuidas", label: L.how },
  { href: "#kkk", label: L.faq },
];

/** Transparent over the hero photo; solid white with blur after 20px of scroll. */
export function LandingHeader() {
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const menuId = useId();

  useMotionValueEvent(scrollY, "change", (y) => setSolid(y > 20));
  useEffect(() => setSolid(window.scrollY > 20), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const dark = solid || open; // dark text on a white background
  const text = dark ? "text-slate-700 hover:text-slate-950" : "text-white/90 hover:text-white";

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Background layer fades in (opacity only). */}
      <div
        className={`absolute inset-0 border-b border-slate-200/80 bg-white/85 shadow-sm backdrop-blur-md transition-opacity duration-300 ${
          dark ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden="true"
      />
      <nav aria-label={L.label} className="relative mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="focus-ring rounded-lg" aria-label={t.nav.home}>
          <Logo textClassName={dark ? "text-slate-900" : "text-white"} />
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className={`focus-ring rounded text-sm font-medium transition-colors duration-300 ${text}`}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-5 md:flex">
          <Link href="/login" className={`focus-ring rounded text-sm font-medium transition-colors duration-300 ${text}`}>
            {L.login}
          </Link>
          <CtaLink href="/login?mode=signup" size="sm">
            {L.cta}
          </CtaLink>
        </div>

        <button
          type="button"
          className={`focus-ring -mr-2 flex h-10 w-10 items-center justify-center rounded-lg transition-colors duration-300 md:hidden ${
            dark ? "text-slate-800" : "text-white"
          }`}
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? L.closeMenu : L.openMenu}
          onClick={() => setOpen((o) => !o)}
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            className="relative border-b border-slate-200 bg-white px-4 pb-5 pt-2 shadow-lg md:hidden"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: DURATION.fast, ease: EASE_OUT }}
          >
            <ul className="space-y-1">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} onClick={() => setOpen(false)} className="focus-ring block rounded-lg px-3 py-2.5 font-medium text-slate-800 hover:bg-slate-100">
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <Link href="/login" className="focus-ring block rounded-lg px-3 py-2.5 font-medium text-slate-800 hover:bg-slate-100">
                  {L.login}
                </Link>
              </li>
            </ul>
            <CtaLink href="/login?mode=signup" className="mt-3 w-full">
              {L.cta}
            </CtaLink>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
