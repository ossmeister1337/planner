"use server";

import { redirect } from "next/navigation";
import { resolveAccess } from "@/lib/access";
import { run, str, uuid } from "@/lib/action-utils";
import { dayCount, isISODate } from "@/lib/dates";
import { t } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";

export interface NewTripState {
  error?: string;
}

export async function createTrip(_prev: NewTripState, formData: FormData): Promise<NewTripState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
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

  const { data, error } = await supabase
    .from("trips")
    .insert({
      owner_id: user.id,
      name,
      destination: destination ?? "",
      start_date: startDate,
      end_date: endDate,
      currency,
    })
    .select("id")
    .single();
  if (error || !data) {
    console.error(error);
    return { error: t.common.error };
  }
  redirect(`/trips/${data.id}`);
}

export async function deleteTrip(tripId: string) {
  const result = await run(async () => {
    const { db } = await resolveAccess({ tripId: uuid(tripId) }, "owner");
    const { error } = await db.from("trips").delete().eq("id", tripId);
    if (error) throw error;
    return true;
  });
  if (result.ok) redirect("/trips");
  return result;
}
