import "server-only";
import { query, queryOne } from "./db";
import type { Checklist, ChecklistBundle, ChecklistItem, Stop, Trip, TripBundle } from "./types";

const STOP_COLUMNS =
  "id, trip_id, date, time::text as time, place_id, place_name, address, lat, lng, price, currency, description, notes, sort_order, created_at";

export function loadStops(tripId: string): Promise<Stop[]> {
  return query<Stop>(
    `select ${STOP_COLUMNS} from stops where trip_id = $1 order by date, sort_order, created_at`,
    [tripId],
  );
}

export async function loadChecklists(tripId: string): Promise<ChecklistBundle> {
  const [checklists, items] = await Promise.all([
    query<Checklist>(
      "select id, trip_id, stop_id, title, created_at from checklists where trip_id = $1 order by created_at",
      [tripId],
    ),
    query<ChecklistItem>(
      `select i.id, i.checklist_id, i.text, i.is_done, i.sort_order
         from checklist_items i join checklists c on c.id = i.checklist_id
        where c.trip_id = $1
        order by i.sort_order, i.created_at`,
      [tripId],
    ),
  ]);
  return { checklists, items };
}

export function loadTrip(tripId: string): Promise<Trip | null> {
  return queryOne<Trip>(
    "select id, owner_id, name, destination, start_date, end_date, currency, created_at from trips where id = $1",
    [tripId],
  );
}

export async function loadBundle(tripId: string): Promise<TripBundle | null> {
  const trip = await loadTrip(tripId);
  if (!trip) return null;
  const [stops, lists] = await Promise.all([loadStops(tripId), loadChecklists(tripId)]);
  return { trip, stops, ...lists };
}
