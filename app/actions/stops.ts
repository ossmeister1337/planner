"use server";

import { resolveAccess } from "@/lib/access";
import { run, str, uuid, ValidationError } from "@/lib/action-utils";
import { loadStops, loadTrip } from "@/lib/data";
import { isISODate } from "@/lib/dates";
import { query, queryOne } from "@/lib/db";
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
  const hasCoords =
    lat != null && lng != null && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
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

type StopValues = ReturnType<typeof cleanStopInput>;

async function assertDateInTrip(tripId: string, date: string) {
  const trip = await loadTrip(tripId);
  if (!trip) throw new ValidationError(t.errors.notFound);
  if (date < trip.start_date || date > trip.end_date) throw new ValidationError(t.errors.dateOutOfRange);
}

/** Write sort_order = position for the given stop ids (in order). */
async function renumber(tripId: string, orderedIds: string[]) {
  if (orderedIds.length === 0) return;
  await query(
    `update stops s set sort_order = v.ord - 1
       from unnest($1::uuid[]) with ordinality as v(id, ord)
      where s.id = v.id and s.trip_id = $2`,
    [orderedIds, tripId],
  );
}

async function dayStops(tripId: string, date: string) {
  return query<{ id: string; time: string | null }>(
    "select id, time::text as time from stops where trip_id = $1 and date = $2 order by sort_order, created_at",
    [tripId, date],
  );
}

/** Put a stop into its day at the position matching its time, then renumber the day. */
async function placeByTime(tripId: string, stopId: string) {
  const me = await queryOne<{ date: string; time: string | null }>(
    "select date, time::text as time from stops where id = $1 and trip_id = $2",
    [stopId, tripId],
  );
  if (!me) return;
  const others = (await dayStops(tripId, me.date)).filter((s) => s.id !== stopId);
  let index = others.length;
  if (me.time) {
    const after = others.findIndex((o) => o.time && o.time > me.time!);
    if (after !== -1) index = after;
  }
  const ids = others.map((o) => o.id);
  ids.splice(index, 0, stopId);
  await renumber(tripId, ids);
}

const VALUE_COLUMNS = ["date", "time", "place_id", "place_name", "address", "lat", "lng", "price", "currency", "description"] as const;
const valueParams = (v: StopValues) => VALUE_COLUMNS.map((c) => v[c]);

export async function createStop(ctx: AccessContext, input: StopInput) {
  return run<Stop[]>(async () => {
    await resolveAccess(ctx, "edit");
    const values = cleanStopInput(input);
    await assertDateInTrip(ctx.tripId, values.date);
    const row = await queryOne<{ id: string }>(
      `insert into stops (trip_id, ${VALUE_COLUMNS.join(", ")}, sort_order)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 9999)
       returning id`,
      [ctx.tripId, ...valueParams(values)],
    );
    await placeByTime(ctx.tripId, row!.id);
    return loadStops(ctx.tripId);
  });
}

export async function updateStop(ctx: AccessContext, stopId: string, input: StopInput) {
  return run<Stop[]>(async () => {
    await resolveAccess(ctx, "edit");
    const id = uuid(stopId);
    const values = cleanStopInput(input);
    await assertDateInTrip(ctx.tripId, values.date);
    const before = await queryOne<{ date: string; time: string | null }>(
      "select date, time::text as time from stops where id = $1 and trip_id = $2",
      [id, ctx.tripId],
    );
    if (!before) throw new ValidationError(t.errors.notFound);
    await query(
      `update stops set ${VALUE_COLUMNS.map((c, i) => `${c} = $${i + 3}`).join(", ")}
        where id = $1 and trip_id = $2`,
      [id, ctx.tripId, ...valueParams(values)],
    );
    const beforeTime = before.time ? before.time.slice(0, 5) : null;
    if (before.date !== values.date || beforeTime !== values.time) await placeByTime(ctx.tripId, id);
    return loadStops(ctx.tripId);
  });
}

export async function updateStopNotes(ctx: AccessContext, stopId: string, notes: string) {
  return run<Stop[]>(async () => {
    await resolveAccess(ctx, "edit");
    await query("update stops set notes = $3 where id = $1 and trip_id = $2", [uuid(stopId), ctx.tripId, str(notes, 20000)]);
    return loadStops(ctx.tripId);
  });
}

export async function deleteStop(ctx: AccessContext, stopId: string) {
  return run<Stop[]>(async () => {
    await resolveAccess(ctx, "edit");
    await query("delete from stops where id = $1 and trip_id = $2", [uuid(stopId), ctx.tripId]);
    return loadStops(ctx.tripId);
  });
}

export async function moveStop(ctx: AccessContext, stopId: string, direction: "up" | "down") {
  return run<Stop[]>(async () => {
    await resolveAccess(ctx, "edit");
    const id = uuid(stopId);
    const me = await queryOne<{ date: string }>("select date from stops where id = $1 and trip_id = $2", [id, ctx.tripId]);
    if (!me) throw new ValidationError(t.errors.notFound);
    const ids = (await dayStops(ctx.tripId, me.date)).map((s) => s.id);
    const i = ids.indexOf(id);
    const j = direction === "up" ? i - 1 : i + 1;
    if (i !== -1 && j >= 0 && j < ids.length) {
      [ids[i], ids[j]] = [ids[j], ids[i]];
      await renumber(ctx.tripId, ids);
    }
    return loadStops(ctx.tripId);
  });
}
