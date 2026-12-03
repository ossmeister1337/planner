import type { Metadata } from "next";
import { connection } from "next/server";
import { NewTripForm } from "@/components/trips/NewTripForm";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.trips.newTitle };

export default async function NewTripPage() {
  await connection(); // render per request so "today" is current
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Tallinn" }).format(new Date());
  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <h1 className="text-2xl font-semibold sm:text-3xl">{t.trips.newTitle}</h1>
      <NewTripForm today={today} />
    </div>
  );
}
