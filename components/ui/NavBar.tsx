"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { t } from "@/lib/i18n";
import { Logo } from "./Logo";
import { LinkButton } from "./PrimaryButton";

export interface NavUser {
  username: string;
  displayName: string | null;
}

/** Top bar: logo, links, user menu and log out. Hamburger menu on mobile. */
export function NavBar({ user }: { user: NavUser | null }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const mobileId = useId();
  const userMenuId = useId();
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setUserOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!userOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!userRef.current?.contains(e.target as Node)) setUserOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setUserOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [userOpen]);

  const links = user
    ? [
        { href: "/trips", label: t.nav.myTrips },
        { href: "/trips/new", label: t.nav.newTrip },
      ]
    : [];
  const isActive = (href: string) => pathname === href;
  const name = user?.displayName || user?.username || "";
  const initial = name.slice(0, 1).toUpperCase();

  const logout = (
    <form action="/auth/signout" method="post">
      <button type="submit" className="focus-ring w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100">
        {t.nav.logout}
      </button>
    </form>
  );

  return (
    <header className="sticky top-0 z-40 h-[var(--nav-h)] border-b border-slate-200/70 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4">
        <Link href={user ? "/trips" : "/"} className="focus-ring rounded-lg" aria-label={t.nav.home}>
          <Logo />
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`focus-ring rounded-lg px-3 py-2 text-sm font-medium ${
                isActive(l.href) ? "text-accent-700" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {l.label}
            </Link>
          ))}
          {user ? (
            <div ref={userRef} className="relative ml-2">
              <button
                type="button"
                className="focus-ring flex h-9 w-9 items-center justify-center rounded-full bg-accent-100 font-semibold text-accent-800"
                aria-haspopup="menu"
                aria-expanded={userOpen}
                aria-controls={userMenuId}
                aria-label={t.nav.userMenu}
                onClick={() => setUserOpen((o) => !o)}
              >
                {initial}
              </button>
              {userOpen && (
                <div id={userMenuId} role="menu" className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-2 shadow-soft">
                  <p className="truncate px-3 py-2 text-sm text-slate-500">{name}</p>
                  {logout}
                </div>
              )}
            </div>
          ) : (
            <LinkButton href="/login" size="sm">
              {t.nav.login}
            </LinkButton>
          )}
        </div>

        {/* Mobile */}
        <div className="md:hidden">
          {user ? (
            <button
              type="button"
              className="focus-ring rounded-lg p-2 text-slate-700"
              aria-expanded={mobileOpen}
              aria-controls={mobileId}
              aria-label={t.nav.menu}
              onClick={() => setMobileOpen((o) => !o)}
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                {mobileOpen ? <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" /> : <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />}
              </svg>
            </button>
          ) : (
            <LinkButton href="/login" size="sm">
              {t.nav.login}
            </LinkButton>
          )}
        </div>
      </nav>

      {user && mobileOpen && (
        <div id={mobileId} className="border-b border-slate-200 bg-white px-4 pb-3 shadow-soft md:hidden">
          <p className="truncate px-3 py-2 text-sm text-slate-500">{name}</p>
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className="focus-ring block rounded-lg px-3 py-2.5 font-medium text-slate-800 hover:bg-slate-100"
            >
              {l.label}
            </Link>
          ))}
          {logout}
        </div>
      )}
    </header>
  );
}
