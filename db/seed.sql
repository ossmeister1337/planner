-- Tripline – demo trip seed: "Lissabon & Sintra" (4 days, 13 stops).
-- Same content as lib/demo.ts (used by /demo and the landing page mockups).
--
-- Run with `npm run db:seed` (needs DATABASE_URL), or paste into
-- Railway → Postgres → Data → Query.
--
-- Owner: the user named 'tripline-demo' if it exists (`npm run db:seed` creates
-- it when DEMO_PASSWORD is set), otherwise the earliest registered user.
-- Also creates a read-only share link at <APP_URL>/share/demo-lissabon-vaade-0001

do $$
declare
  v_owner uuid;
  v_trip  uuid := gen_random_uuid();
  v_start date := current_date + 14;
  v_pena  uuid;
  v_pack  uuid := gen_random_uuid();
  v_sintra uuid := gen_random_uuid();
begin
  select id into v_owner from users order by (username = 'tripline-demo') desc, created_at limit 1;
  if v_owner is null then
    raise notice 'No users found. Register in the app first, then run this seed again.';
    return;
  end if;
  if exists (select 1 from share_links where token = 'demo-lissabon-vaade-0001') then
    raise notice 'Demo trip already exists.';
    return;
  end if;

  insert into trips (id, owner_id, name, destination, start_date, end_date, currency)
  values (v_trip, v_owner, 'Lissabon & Sintra', 'Lissabon, Portugal', v_start, v_start + 3, 'EUR');
  insert into trip_members (trip_id, user_id, role) values (v_trip, v_owner, 'owner');

  insert into stops (trip_id, date, time, place_name, address, lat, lng, price, currency, description, notes, sort_order) values
    (v_trip, v_start,     '11:40', 'Lissaboni lennujaam', 'Aeroporto Humberto Delgado, Lissabon', 38.7742, -9.1342, 4, 'EUR',
     'Aerobus kesklinna, sõit ~30 min.', E'Pileti saab osta bussist või veebist. Väljub iga **20 min**.', 0),
    (v_trip, v_start,     '13:30', 'Majutus Alfamas', 'Rua de São Miguel, Alfama, Lissabon', 38.7115, -9.1300, 360, 'EUR',
     'Check-in, 3 ööd.', E'Broneering nr **LX-2291**.\nVõtmekarp ukse kõrval – kood tuleb päev enne saabumist.', 1),
    (v_trip, v_start,     '16:00', 'Tramm 28', 'Largo Martim Moniz, Lissabon', 38.7163, -9.1357, 3, 'EUR',
     'Klassikaline sõit läbi Alfama ja Graça.', null, 2),
    (v_trip, v_start,     '20:00', 'Time Out Market', 'Av. 24 de Julho 49, Lissabon', 38.7071, -9.1458, 28, 'EUR',
     'Õhtusöök turuhallis.', null, 3),
    (v_trip, v_start + 1, '09:30', 'Jerónimose klooster', 'Praça do Império, Belém, Lissabon', 38.6979, -9.2068, 18, 'EUR',
     'Manueliini stiilis klooster – pilet osta ette.', null, 0),
    (v_trip, v_start + 1, '11:30', 'Pastéis de Belém', 'Rua de Belém 84–92, Lissabon', 38.6975, -9.2032, 12, 'EUR',
     'Kuulsad pastel de nata''d otse ahjust.', null, 1),
    (v_trip, v_start + 1, '12:30', 'Belémi torn', 'Av. Brasília, Belém, Lissabon', 38.6916, -9.2160, 10, 'EUR',
     '16. sajandi kindlus Tejo jõe ääres.', null, 2),
    (v_trip, v_start + 1, '19:30', 'LX Factory', 'R. Rodrigues de Faria 103, Lissabon', 38.7031, -9.1785, 56, 'EUR',
     'Õhtusöök ja raamatupood Ler Devagar.', null, 3),
    (v_trip, v_start + 2, '09:30', 'Pena palee', 'Estrada da Pena, Sintra', 38.7876, -9.3906, 20, 'EUR',
     'Värvikirev romantiline loss mäe otsas.',
     E'Rong Rossio jaamast Sintrasse ~40 min.\nJaamast buss **434** üles palee juurde.\n\nPiletid **kindlasti ette** – järjekorrad on pikad.', 0),
    (v_trip, v_start + 2, '13:30', 'Quinta da Regaleira', 'R. Barbosa du Bocage 5, Sintra', 38.7963, -9.3961, 15, 'EUR',
     'Initsiatsioonikaev ja salapärased aiad.', null, 1),
    (v_trip, v_start + 2, '17:30', 'Cabo da Roca', 'Estrada do Cabo da Roca, Colares', 38.7804, -9.4989, 0, 'EUR',
     'Mandri-Euroopa läänepoolseim tipp – päikeseloojang.', null, 2),
    (v_trip, v_start + 3, '10:00', 'Praça do Comércio', 'Praça do Comércio, Lissabon', 38.7076, -9.1365, null, 'EUR',
     'Hommikukohv jõe ääres, siis viimased suveniirid.', null, 0),
    (v_trip, v_start + 3, '15:00', 'Lissaboni lennujaam', 'Aeroporto Humberto Delgado, Lissabon', 38.7742, -9.1342, 4, 'EUR',
     'Lend koju 17:10.', null, 1);

  select id into v_pena from stops where trip_id = v_trip and place_name = 'Pena palee';

  insert into checklists (id, trip_id, stop_id, title) values
    (v_pack, v_trip, null, 'Pakkimisnimekiri'),
    (v_sintra, v_trip, v_pena, 'Sintra päevaks');

  insert into checklist_items (checklist_id, text, is_done, sort_order) values
    (v_pack, 'Pass / ID-kaart', true, 0),
    (v_pack, 'Reisikindlustus', true, 1),
    (v_pack, 'Telefonilaadija', true, 2),
    (v_pack, 'Päikesekreem', false, 3),
    (v_pack, 'Mugavad jalanõud', false, 4),
    (v_pack, 'Ujumisriided', false, 5),
    (v_sintra, 'Rongipiletid', true, 0),
    (v_sintra, 'Pena piletid', true, 1),
    (v_sintra, 'Tuulejope', false, 2),
    (v_sintra, 'Vesi ja snäkid', false, 3);

  insert into share_links (trip_id, token, permission, created_by)
  values (v_trip, 'demo-lissabon-vaade-0001', 'view', v_owner);

  raise notice 'Demo trip created: %', v_trip;
end;
$$;
