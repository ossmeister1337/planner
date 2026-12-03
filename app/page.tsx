import { Card } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/PrimaryButton";
import { t } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/auth/session";

export default async function LandingPage() {
  const user = await getCurrentUser();
  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-12 sm:pt-20">
      <section className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-accent-700">{t.app.tagline}</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">{t.landing.title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-600">{t.landing.pitch}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          {user ? (
            <LinkButton href="/trips">{t.landing.ctaLoggedIn}</LinkButton>
          ) : (
            <>
              <LinkButton href="/login?mode=signup">{t.landing.cta}</LinkButton>
              <LinkButton href="/login" variant="secondary">
                {t.nav.login}
              </LinkButton>
            </>
          )}
          <LinkButton href="/demo" variant="secondary">
            {t.landing.demo}
          </LinkButton>
        </div>
      </section>

      <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {t.landing.features.map((f, i) => (
          <Card as="li" key={f.title}>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-50 font-semibold text-accent-700" aria-hidden="true">
              {i + 1}
            </span>
            <h2 className="mt-3 font-semibold">{f.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{f.text}</p>
          </Card>
        ))}
      </ul>
    </div>
  );
}
