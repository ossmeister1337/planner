-- Tripline – demo trip seed. Run with `npm run db:seed` (needs DATABASE_URL),
-- or paste into Railway → Postgres → Data → Query.
-- Register at least one user in the app first; the demo trip goes to the
-- earliest registered user. A read-only share link is created at
--   <APP_URL>/share/demo-riia-vaade-0001

do $$
declare
  v_owner uuid;
  v_trip  uuid := gen_random_uuid();
  v_hike  uuid;
  v_pack  uuid := gen_random_uuid();
  v_bring uuid := gen_random_uuid();
begin
  select id into v_owner from users order by created_at limit 1;
  if v_owner is null then
    raise notice 'No users found. Register in the app first, then run this seed again.';
    return;
  end if;
  if exists (select 1 from share_links where token = 'demo-riia-vaade-0001') then
    raise notice 'Demo trip already exists.';
    return;
  end if;

  insert into trips (id, owner_id, name, destination, start_date, end_date, currency)
  values (v_trip, v_owner, 'Pikk nädalavahetus Riias', 'Riia, Läti', date '2027-05-14', date '2027-05-16', 'EUR');
  insert into trip_members (trip_id, user_id, role) values (v_trip, v_owner, 'owner');

  insert into stops (trip_id, date, time, place_name, address, lat, lng, price, currency, description, notes, sort_order) values
    (v_trip, '2027-05-14', '09:30', 'Tallinna bussijaam', 'Lastekodu 46, Tallinn', 59.4285, 24.7720, 25.00, 'EUR',
     'Lux Expressi buss Riiga.', E'**Pilet:** Lux Express, istekoht 14.\nVõta kaasa ID-kaart.', 0),
    (v_trip, '2027-05-14', '14:15', 'Hotell Vecrīga', 'Vecrīga, Riia', 56.9483, 24.1066, 180.00, 'EUR',
     'Check-in, 2 ööd.', E'Broneering nr **RX-4821**.\nHommikusöök 7–10.', 1),
    (v_trip, '2027-05-14', '19:00', 'Riia keskturg', 'Prāgas iela 1, Riia', 56.9440, 24.1145, 30.00, 'EUR',
     'Õhtusöök turuhallides.', null, 2),
    (v_trip, '2027-05-15', '10:00', 'Riia vanalinn', 'Vecrīga, Riia', 56.9496, 24.1052, null, 'EUR',
     'Jalutuskäik: Toomkirik, Kolm venda, Mustpeade maja.', null, 0),
    (v_trip, '2027-05-15', '13:00', 'Läti rahvusliku kunsti muuseum', 'Jaņa Rozentāla laukums 1, Riia', 56.9565, 24.1093, 12.00, 'EUR',
     'Püsiekspositsioon.', null, 1),
    (v_trip, '2027-05-16', '09:00', 'Ķemeri rahvuspark – rabarada', 'Ķemeri, Jūrmala', 56.9653, 23.4887, 0.00, 'EUR',
     'Laudtee matk rabas (~3,4 km).', E'Rong Riiast Ķemerisse ~1 h.\nParkla raja alguses.', 0),
    (v_trip, '2027-05-16', '17:30', 'Riia bussijaam', 'Prāgas iela 1, Riia', 56.9450, 24.1160, 25.00, 'EUR',
     'Buss tagasi Tallinna.', null, 1);

  select id into v_hike from stops where trip_id = v_trip and place_name like 'Ķemeri%';

  insert into checklists (id, trip_id, stop_id, title) values
    (v_pack, v_trip, null, 'Pakkimisnimekiri'),
    (v_bring, v_trip, v_hike, 'Matkale kaasa');

  insert into checklist_items (checklist_id, text, is_done, sort_order) values
    (v_pack, 'Pass / ID-kaart', true, 0),
    (v_pack, 'Telefonilaadija', false, 1),
    (v_pack, 'Vihmajope', false, 2),
    (v_pack, 'Mugavad jalanõud', false, 3),
    (v_bring, 'Veepudel', false, 0),
    (v_bring, 'Võileivad', false, 1),
    (v_bring, 'Putukatõrje', false, 2);

  insert into share_links (trip_id, token, permission, created_by)
  values (v_trip, 'demo-riia-vaade-0001', 'view', v_owner);

  raise notice 'Demo trip created: %', v_trip;
end;
$$;
