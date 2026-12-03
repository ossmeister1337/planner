"use server";

import { redirect } from "next/navigation";
import { resolveAccess } from "@/lib/access";
import { run, str, uuid } from "@/lib/action-utils";
import { getCurrentUser } from "@/lib/auth/session";
import { dayCount, isISODate } from "@/lib/dates";
import { query, transaction } from "@/lib/db";
import { t } from "@/lib/i18n";

export interface NewTripState {
  error?: string;
}

export async function createTrip(_prev: NewTripState, formData: FormData): Promise<NewTripState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/trips/new");

  const startDate = formData.get("start_date");
  const endDate = formData.get("end_date");
  const currency = String(formData.get("currency") || "EUR").toUpperCase();
  let name: string | null;
  let destination: string | null;
  try {
    name = str(formData.get("name"), 120, { required: true });
    destination = str(formData.get("destination"), 120);
  } catch {
    return { error: t.errors.invalid };
  }
  if (!isISODate(startDate) || !isISODate(endDate) || endDate < startDate || dayCount(startDate, endDate) > 366) {
    return { error: t.trips.dateError };
  }
  if (!/^[A-Z]{3}$/.test(currency)) return { error: t.errors.invalid };

  let tripId: string;
  try {
    tripId = await transaction(async (db) => {
      const { rows } = await db.query<{ id: string }>(
        `insert into trips (owner_id, name, destination, start_date, end_date, currency)
         values ($1, $2, $3, $4, $5, $6) returning id`,
        [user.id, name, destination ?? "", startDate, endDate, currency],
      );
      await db.query("insert into trip_members (trip_id, user_id, role) values ($1, $2, 'owner')", [rows[0].id, user.id]);
      return rows[0].id;
    });
  } catch (err) {
    console.error("createTrip failed", err);
    return { error: t.common.error };
  }
  redirect(`/trips/${tripId}`);
}

export async function deleteTrip(tripId: string) {
  const result = await run(async () => {
    await resolveAccess({ tripId: uuid(tripId) }, "owner");
    await query("delete from trips where id = $1", [tripId]);
    return true;
  });
  if (result.ok) redirect("/trips");
  return result;
}
