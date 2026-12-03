import "server-only";
import { parseISODate, toISODate } from "./dates";
import type { Checklist, ChecklistItem, Stop, TripBundle } from "./types";

/**
 * A mock trip for the public /demo page. Lives only in code – nothing is read
 * from or written to the database. Dates are relative to `start` so the demo
 * always looks like an upcoming trip.
 */
export function demoBundle(start: string): TripBundle {
  const day = (offset: number) => toISODate(new Date(parseISODate(start).getTime() + offset * 86_400_000));
  const tripId = "00000000-0000-4000-8000-000000000000";
  const created_at = `${start}T00:00:00Z`;

  const raw: Array<[number, string, string, string, number, number, number | null, string, string | null]> = [
    [0, "09:30", "Tallinna bussijaam", "Lastekodu 46, Tallinn", 59.4285, 24.772, 25, "Lux Expressi buss Riiga.", "**Pilet:** Lux Express, istekoht 14.\nVõta kaasa ID-kaart."],
    [0, "14:15", "Hotell Vecrīga", "Vecrīga, Riia", 56.9483, 24.1066, 180, "Check-in, 2 ööd.", "Broneering nr **RX-4821**.\nHommikusöök 7–10."],
    [0, "19:00", "Riia keskturg", "Prāgas iela 1, Riia", 56.944, 24.1145, 30, "Õhtusöök turuhallides.", null],
    [1, "10:00", "Riia vanalinn", "Vecrīga, Riia", 56.9496, 24.1052, null, "Jalutuskäik: Toomkirik, Kolm venda, Mustpeade maja.", "- Toomkirik\n- Kolm venda\n- Mustpeade maja"],
    [1, "13:00", "Läti rahvusliku kunsti muuseum", "Jaņa Rozentāla laukums 1, Riia", 56.9565, 24.1093, 12, "Püsiekspositsioon.", null],
    [1, "18:30", "Riia raekoja plats", "Rātslaukums, Riia", 56.9475, 24.1067, 45, "Õhtusöök vanalinnas.", null],
    [2, "09:00", "Ķemeri rahvuspark – rabarada", "Ķemeri, Jūrmala", 56.9653, 23.4887, 0, "Laudtee matk rabas (~3,4 km).", "Rong Riiast Ķemerisse ~1 h.\nParkla raja alguses."],
    [2, "17:30", "Riia bussijaam", "Prāgas iela 1, Riia", 56.945, 24.116, 25, "Buss tagasi Tallinna.", null],
  ];

  const order = new Map<number, number>();
  const stops: Stop[] = raw.map(([offset, time, place_name, address, lat, lng, price, description, notes], i) => {
    const sort_order = order.get(offset) ?? 0;
    order.set(offset, sort_order + 1);
    return {
      id: `00000000-0000-4000-8000-0000000001${String(i).padStart(2, "0")}`,
      trip_id: tripId,
      date: day(offset),
      time,
      place_id: null,
      place_name,
      address,
      lat,
      lng,
      price,
      currency: "EUR",
      description,
      notes,
      sort_order,
      created_at,
    };
  });

  const hike = stops.find((s) => s.place_name.startsWith("Ķemeri"))!;
  const checklists: Checklist[] = [
    { id: "00000000-0000-4000-8000-000000000201", trip_id: tripId, stop_id: null, title: "Pakkimisnimekiri", created_at },
    { id: "00000000-0000-4000-8000-000000000202", trip_id: tripId, stop_id: hike.id, title: "Matkale kaasa", created_at },
  ];
  const items: ChecklistItem[] = [
    ["Pass / ID-kaart", true],
    ["Telefonilaadija", true],
    ["Vihmajope", false],
    ["Mugavad jalanõud", false],
  ]
    .map(([text, is_done], i) => ({ checklist_id: checklists[0].id, text, is_done, sort_order: i }))
    .concat(
      ["Veepudel", "Võileivad", "Putukatõrje"].map((text, i) => ({ checklist_id: checklists[1].id, text, is_done: false, sort_order: i })),
    )
    .map((item, i) => ({ ...item, id: `00000000-0000-4000-8000-0000000003${String(i).padStart(2, "0")}` }) as ChecklistItem);

  return {
    trip: {
      id: tripId,
      owner_id: tripId,
      name: "Pikk nädalavahetus Riias",
      destination: "Riia, Läti",
      start_date: day(0),
      end_date: day(2),
      currency: "EUR",
      created_at,
    },
    stops,
    checklists,
    items,
  };
}
