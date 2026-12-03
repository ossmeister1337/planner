import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Checklist, ChecklistBundle, ChecklistItem, Stop, Trip, TripBundle } from "./types";

const STOP_COLUMNS =
  "id, trip_id, date, time, place_id, place_name, address, lat, lng, price, currency, description, notes, sort_order, created_at";

function normalizeStop(row: Record<string, unknown>): Stop {
  const s = row as unknown as Stop;
  return {
    ...s,
    price: s.price == null ? null : Number(s.price),
    lat: s.lat == null ? null : Number(s.lat),
    lng: s.lng == null ? null : Number(s.lng),
  };
}

export async function loadStops(db: SupabaseClient, tripId: string): Promise<Stop[]> {
  const { data, error } = await db
    .from("stops")
    .select(STOP_COLUMNS)
    .eq("trip_id", tripId)
    .order("date")
    .order("sort_order")
    .order("created_at");
  if (error) throw error;
  return (data ?? []).map(normalizeStop);
}

export async function loadChecklists(db: SupabaseClient, tripId: string): Promise<ChecklistBundle> {
  const { data: lists, error } = await db
    .from("checklists")
    .select("id, trip_id, stop_id, title, created_at")
    .eq("trip_id", tripId)
    .order("created_at");
  if (error) throw error;
  const checklists = (lists ?? []) as Checklist[];
  if (checklists.length === 0) return { checklists, items: [] };

  const { data: items, error: itemsError } = await db
    .from("checklist_items")
    .select("id, checklist_id, text, is_done, sort_order")
    .in(
      "checklist_id",
      checklists.map((c) => c.id),
    )
    .order("sort_order")
    .order("created_at");
  if (itemsError) throw itemsError;
  return { checklists, items: (items ?? []) as ChecklistItem[] };
}

export async function loadTrip(db: SupabaseClient, tripId: string): Promise<Trip | null> {
  const { data } = await db
    .from("trips")
    .select("id, owner_id, name, destination, start_date, end_date, currency, created_at")
    .eq("id", tripId)
    .maybeSingle();
  return (data as Trip | null) ?? null;
}

export async function loadBundle(db: SupabaseClient, tripId: string): Promise<TripBundle | null> {
  const trip = await loadTrip(db, tripId);
  if (!trip) return null;
  const [stops, lists] = await Promise.all([loadStops(db, tripId), loadChecklists(db, tripId)]);
  return { trip, stops, ...lists };
}
