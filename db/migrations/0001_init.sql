-- Tripline – initial schema for Railway PostgreSQL.
-- Applied automatically on app start by scripts/migrate.mjs.
-- Access control is enforced in the server code (lib/access.ts); the browser
-- never talks to the database directly.

create table users (
  id            uuid primary key default gen_random_uuid(),
  username      text not null check (username ~ '^[a-z0-9][a-z0-9._-]{1,28}[a-z0-9]$'),
  password_hash text not null,
  display_name  text check (char_length(display_name) <= 80),
  created_at    timestamptz not null default now()
);
create unique index users_username_key on users (lower(username));

create table sessions (
  id         uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  user_id    uuid not null references users (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index sessions_user_idx on sessions (user_id);
create index sessions_expires_idx on sessions (expires_at);

create table trips (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references users (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 120),
  destination text not null default '' check (char_length(destination) <= 120),
  start_date  date not null,
  end_date    date not null,
  currency    text not null default 'EUR' check (currency ~ '^[A-Z]{3}$'),
  created_at  timestamptz not null default now(),
  constraint trips_date_range check (end_date >= start_date and end_date - start_date <= 365)
);
create index trips_owner_idx on trips (owner_id);

create table trip_members (
  trip_id    uuid not null references trips (id) on delete cascade,
  user_id    uuid not null references users (id) on delete cascade,
  role       text not null check (role in ('owner', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (trip_id, user_id)
);
create index trip_members_user_idx on trip_members (user_id);

create table stops (
  id          uuid primary key default gen_random_uuid(),
  trip_id     uuid not null references trips (id) on delete cascade,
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
create index stops_trip_day_idx on stops (trip_id, date, sort_order);

create table checklists (
  id         uuid primary key default gen_random_uuid(),
  trip_id    uuid not null references trips (id) on delete cascade,
  stop_id    uuid,
  title      text not null check (char_length(title) between 1 and 120),
  created_at timestamptz not null default now(),
  -- A stop checklist must belong to a stop of the same trip.
  foreign key (stop_id, trip_id) references stops (id, trip_id) on delete cascade
);
create index checklists_trip_idx on checklists (trip_id);

create table checklist_items (
  id           uuid primary key default gen_random_uuid(),
  checklist_id uuid not null references checklists (id) on delete cascade,
  text         text not null check (char_length(text) between 1 and 300),
  is_done      boolean not null default false,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now()
);
create index checklist_items_list_idx on checklist_items (checklist_id, sort_order);

create table share_links (
  id         uuid primary key default gen_random_uuid(),
  trip_id    uuid not null references trips (id) on delete cascade,
  token      text not null unique check (char_length(token) >= 16),
  permission text not null check (permission in ('view', 'edit')),
  created_by uuid references users (id) on delete set null,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);
create index share_links_trip_idx on share_links (trip_id);
