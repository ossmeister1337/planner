"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { resolveAccess } from "@/lib/access";
import { run, str, uuid, ValidationError } from "@/lib/action-utils";
import { loadStops, loadTrip } from "@/lib/data";
import { isISODate } from "@/lib/dates";
import { t } from "@/lib/i18n";
import type { AccessContext, Stop, StopInput } from "@/lib/types";

function cleanStopInput(input: StopInput) {
  if (!isISODate(input.date)) throw new ValidationError(t.errors.invalid);
  const time = input.time ? String(input.time).slice(0, 5) : null;
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new ValidationError(t.errors.invalid);
  const price = input.price == null || (input.price as unknown) === "" ? null : Number(input.price);
  if (price != null && (!Number.isFinite(price) || price < 0 || price > 1e9)) {
    throw new ValidationError(t.errors.invalid);
  }
  const currency = String(input.currency || "EUR").toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) throw new ValidationError(t.errors.invalid);
  const lat = input.lat == null ? null : Number(input.lat);
  const lng = input.lng == null ? null : Number(input.lng);
  const hasCoords = lat != null && lng != null && Number.isFinite(lat) && Number.isFinite(lng);
  return {
    date: input.date,
    time,
    place_id: str(input.place_id, 300),
    place_name: str(input.place_name, 200, { required: true })!,
    address: str(input.address, 300),
    lat: hasCoords ? lat : null,
    lng: hasCoords ? lng : null,
    price: price == null ? null : Math.round(price * 100) / 100,
    currency,
    description: str(input.description, 500),
  };
}

async function assertDateInTrip(db: SupabaseClient, tripId: string, date: string) {
  const trip = await loadTrip(db, tripId);
  if (!trip) throw new ValidationError(t.errors.notFound);
  if (date < trip.start_date || date > trip.end_date) throw new ValidationError(t.errors.dateOutOfRange);
}

async function renumber(db: SupabaseClient, tripId: string, ordered: { id: string; sort_order: number }[]) {
  await Promise.all(
    ordered.map((s, i) =>
      s.sort_order === i
        ? null
        : db.from("stops").update({ sort_order: i }).eq("id", s.id).eq("trip_id", tripId),
    ),
  );
}

/** Put a stop into its day at the position matching its time, then renumber the day. */
async function placeByTime(db: SupabaseClient, tripId: string, stopId: string) {
  const { data: me } = await db.from("stops").select("date, time").eq("id", stopId).eq("trip_id", tripId).single();
  if (!me) return;
  const { data: day } = await db
    .from("stops")
    .select("id, time, sort_order")
    .eq("trip_id", tripId)
    .eq("date", me.date)
    .order("sort_order")
    .order("created_at");
  const others = (day ?? []).filter((s) => s.id !== stopId);
  let index = others.length;
  if (me.time) {
    const after = others.findIndex((o) => o.time && o.time > me.time);
    if (after !== -1) index = after;
  }
  const ordered = [...others];
  ordered.splice(index, 0, { id: stopId, time: me.time, sort_order: -1 });
  await renumber(db, tripId, ordered);
}

export async function createStop(ctx: AccessContext, input: StopInput) {
  return run<Stop[]>(async () => {
    const { db } = await resolveAccess(ctx, "edit");
    const values = cleanStopInput(input);
    await assertDateInTrip(db, ctx.tripId, values.date);
    const { data, error } = await db
      .from("stops")
      .insert({ ...values, trip_id: ctx.tripId, sort_order: 9999 })
      .select("id")
      .single();
    if (error) throw error;
    await placeByTime(db, ctx.tripId, data.id);
    return loadStops(db, ctx.tripId);
  });
}

export async function updateStop(ctx: AccessContext, stopId: string, input: StopInput) {
  return run<Stop[]>(async () => {
    const { db } = await resolveAccess(ctx, "edit");
    const id = uuid(stopId);
    const values = cleanStopInput(input);
    await assertDateInTrip(db, ctx.tripId, values.date);
    const { data: before } = await db
      .from("stops")
      .select("date, time")
      .eq("id", id)
      .eq("trip_id", ctx.tripId)
      .maybeSingle();
    if (!before) throw new ValidationError(t.errors.notFound);
    const { error } = await db.from("stops").update(values).eq("id", id).eq("trip_id", ctx.tripId);
    if (error) throw error;
    const beforeTime = before.time ? String(before.time).slice(0, 5) : null;
    const movedSlot = before.date !== values.date || beforeTime !== values.time;
    if (movedSlot) await placeByTime(db, ctx.tripId, id);
    return loadStops(db, ctx.tripId);
  });
}

export async function updateStopNotes(ctx: AccessContext, stopId: string, notes: string) {
  return run<Stop[]>(async () => {
    const { db } = await resolveAccess(ctx, "edit");
    const { error } = await db
      .from("stops")
      .update({ notes: str(notes, 20000) })
      .eq("id", uuid(stopId))
      .eq("trip_id", ctx.tripId);
    if (error) throw error;
    return loadStops(db, ctx.tripId);
  });
}

export async function deleteStop(ctx: AccessContext, stopId: string) {
  return run<Stop[]>(async () => {
    const { db } = await resolveAccess(ctx, "edit");
    const { error } = await db.from("stops").delete().eq("id", uuid(stopId)).eq("trip_id", ctx.tripId);
    if (error) throw error;
    return loadStops(db, ctx.tripId);
  });
}

export async function moveStop(ctx: AccessContext, stopId: string, direction: "up" | "down") {
  return run<Stop[]>(async () => {
    const { db } = await resolveAccess(ctx, "edit");
    const id = uuid(stopId);
    const { data: me } = await db.from("stops").select("date").eq("id", id).eq("trip_id", ctx.tripId).maybeSingle();
    if (!me) throw new ValidationError(t.errors.notFound);
    const { data: day } = await db
      .from("stops")
      .select("id, sort_order")
      .eq("trip_id", ctx.tripId)
      .eq("date", me.date)
      .order("sort_order")
      .order("created_at");
    const ordered = [...(day ?? [])];
    const i = ordered.findIndex((s) => s.id === id);
    const j = direction === "up" ? i - 1 : i + 1;
    if (i !== -1 && j >= 0 && j < ordered.length) {
      [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
      // Force both swapped rows to be written.
      ordered[i] = { ...ordered[i], sort_order: -1 };
      ordered[j] = { ...ordered[j], sort_order: -1 };
      await renumber(db, ctx.tripId, ordered);
    }
    return loadStops(db, ctx.tripId);
  });
}
