import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/PrimaryButton";
import { getCurrentUser } from "@/lib/auth/session";
import { dayCount, formatRange } from "@/lib/dates";
import { query } from "@/lib/db";
import { t } from "@/lib/i18n";
import { formatTotals, sumByCurrency } from "@/lib/money";

export const metadata: Metadata = { title: t.trips.title };

interface TripRow {
  id: string;
  owner_id: string;
  name: string;
  destination: string;
  start_date: string;
  end_date: string;
  currency: string;
  stops: { price: number | null; currency: string }[];
}

export default async function TripsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/trips");

  const trips = await query<TripRow>(
    `select t.id, t.owner_id, t.name, t.destination, t.start_date, t.end_date, t.currency,
            coalesce(
              json_agg(json_build_object('price', s.price, 'currency', s.currency)) filter (where s.id is not null),
              '[]'
            ) as stops
       from trips t
       join trip_members m on m.trip_id = t.id and m.user_id = $1
       left join stops s on s.trip_id = t.id
      group by t.id
      order by t.start_date, t.created_at`,
    [user.id],
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold sm:text-3xl">{t.trips.title}</h1>
        <LinkButton href="/trips/new">+ {t.nav.newTrip}</LinkButton>
      </div>

      {trips.length === 0 ? (
        <Card className="mt-8 text-center !py-12">
          <p className="text-slate-600">{t.trips.empty}</p>
          <LinkButton href="/trips/new" className="mt-4">
            {t.trips.emptyCta}
          </LinkButton>
        </Card>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => {
            const total = formatTotals(sumByCurrency(trip.stops), trip.currency);
            return (
              <li key={trip.id}>
                <Link href={`/trips/${trip.id}`} className="focus-ring block rounded-2xl">
                  <Card className="h-full transition-shadow hover:shadow-md">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-lg font-semibold leading-snug">{trip.name}</h2>
                      {trip.owner_id !== user.id && (
                        <span className="shrink-0 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                          {t.trips.shared}
                        </span>
                      )}
                    </div>
                    {trip.destination && <p className="mt-0.5 text-slate-600">{trip.destination}</p>}
                    <p className="mt-3 text-sm text-slate-500">
                      {formatRange(trip.start_date, trip.end_date)} · {t.trips.days(dayCount(trip.start_date, trip.end_date))}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
                      <span className="text-slate-500">{t.trips.stops(trip.stops.length)}</span>
                      <span className="font-semibold text-accent-700">
                        <span className="sr-only">{t.trips.total}: </span>
                        {total}
                      </span>
                    </div>
                  </Card>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
