import "server-only";
import { parseISODate, toISODate } from "./dates";
import type { Checklist, ChecklistItem, Stop, TripBundle } from "./types";

/**
 * "Lissabon & Sintra" – the mock trip behind the public /demo page and the
 * landing-page mockups. Lives only in code (nothing touches the database).
 * `db/seed.sql` creates the same trip in the database for screenshots.
 * Dates are relative to `start` so the demo always looks like an upcoming trip.
 */

type RawStop = {
  day: number;
  time: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  price: number | null;
  description: string;
  notes?: string;
};

export const DEMO_STOPS: RawStop[] = [
  { day: 0, time: "11:40", name: "Lissaboni lennujaam", address: "Aeroporto Humberto Delgado, Lissabon", lat: 38.7742, lng: -9.1342, price: 4, description: "Aerobus kesklinna, sõit ~30 min.", notes: "Pileti saab osta bussist või veebist. Väljub iga **20 min**." },
  { day: 0, time: "13:30", name: "Majutus Alfamas", address: "Rua de São Miguel, Alfama, Lissabon", lat: 38.7115, lng: -9.13, price: 360, description: "Check-in, 3 ööd.", notes: "Broneering nr **LX-2291**.\nVõtmekarp ukse kõrval – kood tuleb päev enne saabumist." },
  { day: 0, time: "16:00", name: "Tramm 28", address: "Largo Martim Moniz, Lissabon", lat: 38.7163, lng: -9.1357, price: 3, description: "Klassikaline sõit läbi Alfama ja Graça." },
  { day: 0, time: "20:00", name: "Time Out Market", address: "Av. 24 de Julho 49, Lissabon", lat: 38.7071, lng: -9.1458, price: 28, description: "Õhtusöök turuhallis." },
  { day: 1, time: "09:30", name: "Jerónimose klooster", address: "Praça do Império, Belém, Lissabon", lat: 38.6979, lng: -9.2068, price: 18, description: "Manueliini stiilis klooster – pilet osta ette." },
  { day: 1, time: "11:30", name: "Pastéis de Belém", address: "Rua de Belém 84–92, Lissabon", lat: 38.6975, lng: -9.2032, price: 12, description: "Kuulsad pastel de nata'd otse ahjust." },
  { day: 1, time: "12:30", name: "Belémi torn", address: "Av. Brasília, Belém, Lissabon", lat: 38.6916, lng: -9.216, price: 10, description: "16. sajandi kindlus Tejo jõe ääres." },
  { day: 1, time: "19:30", name: "LX Factory", address: "R. Rodrigues de Faria 103, Lissabon", lat: 38.7031, lng: -9.1785, price: 56, description: "Õhtusöök ja raamatupood Ler Devagar." },
  { day: 2, time: "09:30", name: "Pena palee", address: "Estrada da Pena, Sintra", lat: 38.7876, lng: -9.3906, price: 20, description: "Värvikirev romantiline loss mäe otsas.", notes: "Rong Rossio jaamast Sintrasse ~40 min.\nJaamast buss **434** üles palee juurde.\n\nPiletid **kindlasti ette** – järjekorrad on pikad." },
  { day: 2, time: "13:30", name: "Quinta da Regaleira", address: "R. Barbosa du Bocage 5, Sintra", lat: 38.7963, lng: -9.3961, price: 15, description: "Initsiatsioonikaev ja salapärased aiad." },
  { day: 2, time: "17:30", name: "Cabo da Roca", address: "Estrada do Cabo da Roca, Colares", lat: 38.7804, lng: -9.4989, price: 0, description: "Mandri-Euroopa läänepoolseim tipp – päikeseloojang." },
  { day: 3, time: "10:00", name: "Praça do Comércio", address: "Praça do Comércio, Lissabon", lat: 38.7076, lng: -9.1365, price: null, description: "Hommikukohv jõe ääres, siis viimased suveniirid." },
  { day: 3, time: "15:00", name: "Lissaboni lennujaam", address: "Aeroporto Humberto Delgado, Lissabon", lat: 38.7742, lng: -9.1342, price: 4, description: "Lend koju 17:10." },
];

export const DEMO_PACKING: Array<[string, boolean]> = [
  ["Pass / ID-kaart", true],
  ["Reisikindlustus", true],
  ["Telefonilaadija", true],
  ["Päikesekreem", false],
  ["Mugavad jalanõud", false],
  ["Ujumisriided", false],
];

export const DEMO_SINTRA: Array<[string, boolean]> = [
  ["Rongipiletid", true],
  ["Pena piletid", true],
  ["Tuulejope", false],
  ["Vesi ja snäkid", false],
];

const id = (group: number, n: number) => `00000000-0000-4000-8000-${String(group).padStart(4, "0")}${String(n).padStart(8, "0")}`;

export function demoBundle(start: string): TripBundle {
  const day = (offset: number) => toISODate(new Date(parseISODate(start).getTime() + offset * 86_400_000));
  const tripId = id(0, 0);
  const created_at = `${start}T00:00:00Z`;

  const order = new Map<number, number>();
  const stops: Stop[] = DEMO_STOPS.map((s, i) => {
    const sort_order = order.get(s.day) ?? 0;
    order.set(s.day, sort_order + 1);
    return {
      id: id(1, i),
      trip_id: tripId,
      date: day(s.day),
      time: s.time,
      place_id: null,
      place_name: s.name,
      address: s.address,
      lat: s.lat,
      lng: s.lng,
      price: s.price,
      currency: "EUR",
      description: s.description,
      notes: s.notes ?? null,
      sort_order,
      created_at,
    };
  });

  const pena = stops.find((s) => s.place_name === "Pena palee")!;
  const checklists: Checklist[] = [
    { id: id(2, 0), trip_id: tripId, stop_id: null, title: "Pakkimisnimekiri", created_at },
    { id: id(2, 1), trip_id: tripId, stop_id: pena.id, title: "Sintra päevaks", created_at },
  ];
  const items: ChecklistItem[] = [
    ...DEMO_PACKING.map(([text, is_done], i) => ({ id: id(3, i), checklist_id: checklists[0].id, text, is_done, sort_order: i })),
    ...DEMO_SINTRA.map(([text, is_done], i) => ({ id: id(3, 100 + i), checklist_id: checklists[1].id, text, is_done, sort_order: i })),
  ];

  return {
    trip: {
      id: tripId,
      owner_id: tripId,
      name: "Lissabon & Sintra",
      destination: "Lissabon, Portugal",
      start_date: day(0),
      end_date: day(3),
      currency: "EUR",
      created_at,
    },
    stops,
    checklists,
    items,
  };
}

/** Today in Estonia (YYYY-MM-DD) plus `offsetDays`. */
export function demoStartDate(offsetDays = 14): string {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Tallinn" }).format(new Date());
  return toISODate(new Date(parseISODate(today).getTime() + offsetDays * 86_400_000));
}
