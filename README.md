# Tripline – Trip & Itinerary Planner

Plan a trip day by day in one place: a vertical timeline of stops (time, place, price, description), all locations on one map, notes and checklists, a cost overview, and share links for travel companions.

**Stack:** Next.js 16 (App Router, TypeScript) · Supabase (Postgres, Auth, RLS) · Tailwind CSS · Google Maps JavaScript API + Places API (New) via `@vis.gl/react-google-maps` · deployed on Railway.

The UI is in Estonian. All strings live in [`lib/i18n/et.ts`](lib/i18n/et.ts).

---

## Features

- **Auth**: username + password only, so no emails are ever sent (see "Accounts without email" below). `/trips/*` is protected.
- **Trips**: name, destination, start and end date. The timeline shows one section for every date in the range.
- **Stops**: day, time, Google Places search (stores `place_id`, name, address, lat/lng), price + currency (EUR by default) and a short description. You can edit, delete and reorder stops. New stops slot into the day by time.
- **Timeline**: sticky day headers show the date and that day's total. Tap a card to expand it and see notes (markdown) and stop checklists.
- **Map**: numbered pins, coloured by day, with day filter chips. A pin opens a mini card, and **Ava ajajoonel** ("Open in timeline") scrolls to and highlights that stop. On desktop the map sits beside the timeline.
- **Checklists**: attach a list to the whole trip or to one stop. Add, check off, delete and reorder items.
- **Costs**: per-day totals, the trip total and a per-day breakdown. Totals recalculate on every change. Mixed currencies are summed separately, with no exchange-rate conversion.
- **Sharing**: the owner creates **view** or **edit** links (random 192-bit tokens) and can revoke them. Signed-in visitors can add a shared trip to their own trips and become a viewer or editor.

## Project structure

```
app/
  actions/            Server actions (all writes) – stops, checklists, share, trips
  auth/               Sign-out route
  login/  trips/  share/[token]/
components/
  ui/                 NavBar, Card, PrimaryButton, Loader, Modal (sheet), Logo
  trip/               TripWorkspace, Timeline, DayHeader, StopCard, StopForm,
                      PlaceSearch, MapView, Checklist, CostsSummary, ShareDialog …
lib/
  auth/username.ts    Username rules + username → internal email mapping
  access.ts           Single access gate: member (RLS) or validated share token
  data.ts             Loaders for trips, stops, checklists
  supabase/           Browser, server, admin (service role) clients + proxy helper
  i18n/               UI strings
supabase/
  migrations/0001_init.sql   Schema, helper functions, triggers, RLS policies
  seed.sql                   One demo trip
proxy.ts              Session refresh + route protection (Next.js 16 "proxy")
```

### Security model

- RLS is enabled on every table. Members can read their trips. Owners and editors can write. Only owners manage share links and membership.
- Signed-in members talk to Supabase **as themselves**, so RLS applies.
- Share-link visitors never touch Supabase directly. Every request goes through a server action that first validates the token: it must exist, not be revoked, belong to this trip and carry the right permission (`lib/access.ts`). Only then does the action use the service-role client, and it scopes every query to that trip.
- `SUPABASE_SERVICE_ROLE_KEY` is only read in `lib/supabase/admin.ts`, which imports `server-only`. The build fails if that file ends up in client code.
- Notes are rendered as markdown with raw HTML disabled.

### Accounts without email

Supabase Auth identifies users by email, so each username maps to an internal address, `<username>@users.tripline.local`. That domain never receives mail.

- **Sign-up** runs on the server (`app/actions/auth.ts`). It calls `auth.admin.createUser` with `email_confirm: true`, so the account is active immediately and no confirmation email goes out.
- **Sign-in** happens in the browser with `signInWithPassword`. Supabase's rate limits therefore apply per visitor, not to the Railway server.
- **No self-service password reset.** If a user forgets their password, reset it in Supabase: **Authentication → Users → the user → Reset password**, or call `auth.admin.updateUserById` with a new password.

---

## Setup & deploy

### 1. Create the Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) and run it.
3. Run [`supabase/migrations/0002_usernames.sql`](supabase/migrations/0002_usernames.sql) the same way.
4. Under **Authentication → Providers → Email**, keep **Email** enabled, because password sign-in uses it. Turn **Confirm email** off.
5. Under **Authentication → Sign In / Providers**, turn off **Allow new users to sign up**. This blocks sign-ups through Supabase's public API, where real email addresses could be used. Sign-up in the app still works because it uses the admin API.
6. From **Project Settings → API**, copy the project URL, the `anon` key and the `service_role` key.

### 2. Google Maps key

1. In Google Cloud Console, enable **Maps JavaScript API** and **Places API (New)**.
2. Create an API key. Restrict it to those two APIs, and set **Application restrictions → Websites** (HTTP referrer). You'll add the Railway domain in step 5.
3. Optional: create a **Map ID** (vector, Advanced Markers) and set `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID`. Without it the app uses `DEMO_MAP_ID`, which works but is meant for development.

Without a Maps key the app still works. Places are entered by hand and the map tab shows a notice.

### 3. Environment variables (Railway → service → Variables)

| Variable | Notes |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `anon` public key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only.** Never prefix with `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Referrer-restricted browser key |
| `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID` | Optional |
| `NEXT_PUBLIC_APP_URL` | e.g. `https://tripline.up.railway.app`. Used for share links |

`NEXT_PUBLIC_*` values are inlined at **build** time. If you change one, redeploy.

See [`.env.example`](.env.example).

### 4. Connect GitHub and deploy on Railway

1. In Railway, choose **New Project → Deploy from GitHub repo** and pick this repository.
2. Railway detects Node and runs `npm run build` (`next build`) and then `npm start` (`next start -p $PORT`). No extra config is needed.
3. Under **Settings → Networking**, generate a domain.
4. Every push to `main` deploys automatically.

### 5. Allow the Railway domain

- **Supabase → Authentication → URL Configuration**: set **Site URL** to `https://<your-domain>`. No redirect URLs are needed, because the app sends no emails.
- **Google Cloud → Credentials → your key → Website restrictions**: add `https://<your-domain>/*`.

### 6. Demo data (optional)

Sign up in the deployed app once. Then run [`supabase/seed.sql`](supabase/seed.sql) in the Supabase SQL editor. It creates **"Pikk nädalavahetus Riias"** (a 3-day Riga trip with stops, notes and two checklists) for the earliest registered user, and a read-only link at `/share/demo-riia-vaade-0001`.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run build` | Production build. Run it before every push |
| `npm start` | Start the production server on `$PORT` (defaults to 3000) |
| `npm run typecheck` | TypeScript check only |

## Extending

The code is split so future features have an obvious home:

- **Budget tracking**: add a `category` column to `stops` and extend `lib/money.ts` and `CostsSummary`.
- **Real-time co-editing**: subscribe to Supabase Realtime in `TripWorkspace` and merge rows into the existing state setters.
- **Booking integrations**: add more fields to `stops` and a server action per provider.
- **Offline use**: `TripWorkspace` already holds the whole trip bundle on the client, so it can be cached and mutations queued.
- **English UI**: add `lib/i18n/en.ts` typed as `Dictionary` and switch it in `lib/i18n/index.ts`.
