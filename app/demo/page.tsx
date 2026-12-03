import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { TripWorkspace } from "@/components/trip/TripWorkspace";
import { toISODate } from "@/lib/dates";
import { demoBundle } from "@/lib/demo";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.demo.title };

/** Public, read-only example trip. Mock data from lib/demo.ts – no database. */
export default async function DemoPage() {
  await connection();
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Tallinn" }).format(new Date());
  const start = toISODate(new Date(Date.parse(`${today}T00:00:00Z`) + 14 * 86_400_000));
  const bundle = demoBundle(start);

  const banner = (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <span>{t.demo.banner}</span>
      <Link href="/trips/new" className="focus-ring rounded font-medium underline">
        {t.demo.cta} →
      </Link>
    </div>
  );

  return (
    <TripWorkspace
      initial={bundle}
      access={{ tripId: bundle.trip.id }}
      capabilities={{ canEdit: false, isOwner: false }}
      banner={banner}
    />
  );
}
