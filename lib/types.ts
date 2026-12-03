export type Role = "owner" | "editor" | "viewer";
export type Permission = "view" | "edit";

export interface Trip {
  id: string;
  owner_id: string;
  name: string;
  destination: string;
  start_date: string; // YYYY-MM-DD
  end_date: string; // YYYY-MM-DD
  currency: string;
  created_at: string;
}

export interface Stop {
  id: string;
  trip_id: string;
  date: string; // YYYY-MM-DD
  time: string | null; // HH:MM[:SS]
  place_id: string | null;
  place_name: string;
  address: string | null;
  lat: number | null;
  lng: number | null;
  price: number | null;
  currency: string;
  description: string | null;
  notes: string | null;
  sort_order: number;
  created_at: string;
}

export interface Checklist {
  id: string;
  trip_id: string;
  stop_id: string | null;
  title: string;
  created_at: string;
}

export interface ChecklistItem {
  id: string;
  checklist_id: string;
  text: string;
  is_done: boolean;
  sort_order: number;
}

export interface ShareLink {
  id: string;
  trip_id: string;
  token: string;
  permission: Permission;
  created_at: string;
  revoked_at: string | null;
}

/** Everything the trip workspace needs to render. */
export interface TripBundle {
  trip: Trip;
  stops: Stop[];
  checklists: Checklist[];
  items: ChecklistItem[];
}

export interface ChecklistBundle {
  checklists: Checklist[];
  items: ChecklistItem[];
}

/**
 * Identifies how the current visitor reaches a trip: either as a signed-in
 * member (no token) or through a share link token.
 */
export interface AccessContext {
  tripId: string;
  token?: string;
}

export interface Capabilities {
  canEdit: boolean;
  isOwner: boolean;
}

/** Place data captured from Google Places (or typed in manually). */
export interface PlaceValue {
  place_id: string | null;
  place_name: string;
  address: string | null;
  lat: number | null;
  lng: number | null;
}

export interface StopInput extends PlaceValue {
  date: string;
  time: string | null;
  price: number | null;
  currency: string;
  description: string | null;
}

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };
