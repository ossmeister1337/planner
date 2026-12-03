-- Tripline – initial schema, helper functions, triggers and Row Level Security.
-- Run once in the Supabase SQL editor (or with `supabase db push`).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  created_at   timestamptz not null default now()
);

create table public.trips (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references auth.users (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 120),
  destination text not null default '' check (char_length(destination) <= 120),
  start_date  date not null,
  end_date    date not null,
  currency    text not null default 'EUR' check (currency ~ '^[A-Z]{3}$'),
  created_at  timestamptz not null default now(),
  constraint trips_date_range check (end_date >= start_date and end_date - start_date <= 365)
);
create index trips_owner_idx on public.trips (owner_id);

create table public.trip_members (
  trip_id    uuid not null references public.trips (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  role       text not null check (role in ('owner', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (trip_id, user_id)
);
create index trip_members_user_idx on public.trip_members (user_id);

create table public.stops (
  id          uuid primary key default gen_random_uuid(),
  trip_id     uuid not null references public.trips (id) on delete cascade,
  date        date not null,
  time        time,
  place_id    text,
  place_name  text not null check (char_length(place_name) between 1 and 200),
  address     text check (char_length(address) <= 300),
  lat         double precision check (lat between -90 and 90),
  lng         double precision check (lng between -180 and 180),
  price       numeric(12, 2) check (price >= 0),
  currency    text not null default 'EUR' check (currency ~ '^[A-Z]{3}$'),
  description text check (char_length(description) <= 500),
  notes       text check (char_length(notes) <= 20000),
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  unique (id, trip_id)
);
create index stops_trip_day_idx on public.stops (trip_id, date, sort_order);

create table public.checklists (
  id         uuid primary key default gen_random_uuid(),
  trip_id    uuid not null references public.trips (id) on delete cascade,
  stop_id    uuid,
  title      text not null check (char_length(title) between 1 and 120),
  created_at timestamptz not null default now(),
  -- A stop checklist must belong to a stop of the same trip.
  foreign key (stop_id, trip_id) references public.stops (id, trip_id) on delete cascade
);
create index checklists_trip_idx on public.checklists (trip_id);

create table public.checklist_items (
  id           uuid primary key default gen_random_uuid(),
  checklist_id uuid not null references public.checklists (id) on delete cascade,
  text         text not null check (char_length(text) between 1 and 300),
  is_done      boolean not null default false,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now()
);
create index checklist_items_list_idx on public.checklist_items (checklist_id, sort_order);

create table public.share_links (
  id         uuid primary key default gen_random_uuid(),
  trip_id    uuid not null references public.trips (id) on delete cascade,
  token      text not null unique check (char_length(token) >= 16),
  permission text not null check (permission in ('view', 'edit')),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);
create index share_links_trip_idx on public.share_links (trip_id);

-- ---------------------------------------------------------------------------
-- Helper functions (SECURITY DEFINER so policies don't recurse through RLS)
-- ---------------------------------------------------------------------------

create or replace function public.trip_role(p_trip_id uuid)
returns text
language sql stable security definer set search_path = public
as $$
  select role from public.trip_members
  where trip_id = p_trip_id and user_id = auth.uid()
$$;

create or replace function public.is_trip_member(p_trip_id uuid)
returns boolean
language sql stable security definer set search_path = public
as $$ select public.trip_role(p_trip_id) is not null $$;

create or replace function public.can_edit_trip(p_trip_id uuid)
returns boolean
language sql stable security definer set search_path = public
as $$ select coalesce(public.trip_role(p_trip_id) in ('owner', 'editor'), false) $$;

create or replace function public.is_trip_owner(p_trip_id uuid)
returns boolean
language sql stable security definer set search_path = public
as $$ select coalesce(public.trip_role(p_trip_id) = 'owner', false) $$;

create or replace function public.checklist_trip_id(p_checklist_id uuid)
returns uuid
language sql stable security definer set search_path = public
as $$ select trip_id from public.checklists where id = p_checklist_id $$;

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------

-- Create a profile for every new auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 80), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- The trip owner automatically becomes an 'owner' member.
create or replace function public.handle_new_trip()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.trip_members (trip_id, user_id, role)
  values (new.id, new.owner_id, 'owner')
  on conflict (trip_id, user_id) do update set role = 'owner';
  return new;
end;
$$;

create trigger on_trip_created
  after insert on public.trips
  for each row execute function public.handle_new_trip();

-- Ownership cannot be changed through a regular update (editors may update trips).
create or replace function public.prevent_owner_change()
returns trigger
language plpgsql
as $$
begin
  if new.owner_id is distinct from old.owner_id then
    raise exception 'owner_id cannot be changed';
  end if;
  return new;
end;
$$;

create trigger trips_prevent_owner_change
  before update on public.trips
  for each row execute function public.prevent_owner_change();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles        enable row level security;
alter table public.trips           enable row level security;
alter table public.trip_members    enable row level security;
alter table public.stops           enable row level security;
alter table public.checklists      enable row level security;
alter table public.checklist_items enable row level security;
alter table public.share_links     enable row level security;

-- profiles: you can read yourself and people you share a trip with; edit only yourself.
create policy profiles_select on public.profiles for select to authenticated
  using (
    id = auth.uid()
    or exists (
      select 1 from public.trip_members mine
      join public.trip_members theirs on theirs.trip_id = mine.trip_id
      where mine.user_id = auth.uid() and theirs.user_id = profiles.id
    )
  );
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- trips
create policy trips_select on public.trips for select to authenticated
  using (owner_id = auth.uid() or public.is_trip_member(id));
create policy trips_insert on public.trips for insert to authenticated
  with check (owner_id = auth.uid());
create policy trips_update on public.trips for update to authenticated
  using (public.can_edit_trip(id)) with check (public.can_edit_trip(id));
create policy trips_delete on public.trips for delete to authenticated
  using (owner_id = auth.uid());

-- trip_members: members see each other; only owners manage membership.
create policy trip_members_select on public.trip_members for select to authenticated
  using (public.is_trip_member(trip_id));
create policy trip_members_insert on public.trip_members for insert to authenticated
  with check (public.is_trip_owner(trip_id));
create policy trip_members_update on public.trip_members for update to authenticated
  using (public.is_trip_owner(trip_id)) with check (public.is_trip_owner(trip_id));
create policy trip_members_delete on public.trip_members for delete to authenticated
  using (public.is_trip_owner(trip_id) or user_id = auth.uid());

-- stops
create policy stops_select on public.stops for select to authenticated
  using (public.is_trip_member(trip_id));
create policy stops_insert on public.stops for insert to authenticated
  with check (public.can_edit_trip(trip_id));
create policy stops_update on public.stops for update to authenticated
  using (public.can_edit_trip(trip_id)) with check (public.can_edit_trip(trip_id));
create policy stops_delete on public.stops for delete to authenticated
  using (public.can_edit_trip(trip_id));

-- checklists
create policy checklists_select on public.checklists for select to authenticated
  using (public.is_trip_member(trip_id));
create policy checklists_insert on public.checklists for insert to authenticated
  with check (public.can_edit_trip(trip_id));
create policy checklists_update on public.checklists for update to authenticated
  using (public.can_edit_trip(trip_id)) with check (public.can_edit_trip(trip_id));
create policy checklists_delete on public.checklists for delete to authenticated
  using (public.can_edit_trip(trip_id));

-- checklist_items (access follows the parent checklist's trip)
create policy checklist_items_select on public.checklist_items for select to authenticated
  using (public.is_trip_member(public.checklist_trip_id(checklist_id)));
create policy checklist_items_insert on public.checklist_items for insert to authenticated
  with check (public.can_edit_trip(public.checklist_trip_id(checklist_id)));
create policy checklist_items_update on public.checklist_items for update to authenticated
  using (public.can_edit_trip(public.checklist_trip_id(checklist_id)))
  with check (public.can_edit_trip(public.checklist_trip_id(checklist_id)));
create policy checklist_items_delete on public.checklist_items for delete to authenticated
  using (public.can_edit_trip(public.checklist_trip_id(checklist_id)));

-- share_links: owner only. Token access for anonymous visitors goes through the
-- Next.js server (service role), which validates the token and its permission.
create policy share_links_select on public.share_links for select to authenticated
  using (public.is_trip_owner(trip_id));
create policy share_links_insert on public.share_links for insert to authenticated
  with check (public.is_trip_owner(trip_id) and created_by = auth.uid());
create policy share_links_update on public.share_links for update to authenticated
  using (public.is_trip_owner(trip_id)) with check (public.is_trip_owner(trip_id));
create policy share_links_delete on public.share_links for delete to authenticated
  using (public.is_trip_owner(trip_id));

-- Anonymous users get no direct table access at all.
revoke all on public.profiles, public.trips, public.trip_members, public.stops,
  public.checklists, public.checklist_items, public.share_links from anon;
