import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { t } from "@/lib/i18n";

const F = t.landing.footer;

export function Footer() {
  const links = [
    { href: "/#funktsioonid", label: t.landing.nav.features },
    { href: "/#kkk", label: t.landing.nav.faq },
    { href: "/login", label: t.landing.nav.login },
    { href: "/privaatsus", label: F.privacy },
    { href: "/tingimused", label: F.terms },
  ];
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div>
          <Logo />
          <p className="mt-3 text-sm text-slate-600">{F.tagline}</p>
        </div>
        <nav aria-label={F.links}>
          <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="focus-ring rounded text-slate-600 hover:text-slate-900">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-slate-100">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:justify-between sm:px-6">
          <p>
            © {new Date().getFullYear()} Tripline. {F.rights}
          </p>
          <p>
            {F.photos}{" "}
            <a href="/images/CREDITS.md" className="focus-ring rounded underline decoration-slate-300 hover:text-slate-700">
              Unsplash
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
