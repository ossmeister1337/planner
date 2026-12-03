# Tripline – Trip & Itinerary Planner

Plan a trip day by day in one place: a vertical timeline of stops (time, place, price, description), all locations on one map, notes and checklists, a cost overview, and share links for travel companions.

**Stack:** Next.js 16 (App Router, TypeScript) · Railway PostgreSQL (`pg`) · Tailwind CSS · Google Maps JavaScript API + Places API (New) via `@vis.gl/react-google-maps` · `motion` (landing page animations) · deployed on Railway.

The UI is in Estonian. All strings live in [`lib/i18n/et.ts`](lib/i18n/et.ts).

---

## Features

- **Auth**: username + password only. No email, so nothing is ever sent (see "Accounts" below). `/trips/*` is protected.
- **Trips**: name, destination, start and end date. The timeline shows one section for every date in the range.
- **Stops**: day, time, Google Places search (stores `place_id`, name, address, lat/lng), price + currency (EUR by default) and a short description. You can edit, delete and reorder stops. New stops slot into the day by time.
- **Timeline**: sticky day headers show the date and that day's total. Tap a card to expand it and see notes (markdown) and stop checklists.
- **Map**: numbered pins, coloured by day, with day filter chips. A pin opens a mini card, and **Ava ajajoonel** ("Open in timeline") scrolls to and highlights that stop. On desktop the map sits beside the timeline.
- **Checklists**: attach a list to the whole trip or to one stop. Add, check off, delete and reorder items.
- **Costs**: per-day totals, the trip total and a per-day breakdown. Totals recalculate on every change. Mixed currencies are summed separately, with no exchange-rate conversion.
- **Sharing**: the owner creates **view** or **edit** links (random 192-bit tokens) and can revoke them. Signed-in visitors can add a shared trip to their own trips and become a viewer or editor.

## Landing page

`/` is a marketing page for visitors who aren't signed in. Signed-in users are redirected to `/trips`.

- **Sections** live in `components/landing/`: Hero, HeroBackground, ProblemStrip, FeatureRow, HowItWorks, DemoTabs, Audience, MobileShowcase, Roadmap, Faq, FinalCta, Footer. Shared pieces are DeviceFrame, SectionHeading and Reveal.
- **Copy** is in `lib/i18n/et.ts` under `landing` and `legal`. **Animation settings** (durations, easing, variants) are in `lib/motion.ts`. Reduced motion turns off movement, parallax, the Ken Burns zoom, line drawing and the slideshow.
- **Hero photos** are self-hosted Unsplash images in `public/images/`. Credits are in [`public/images/CREDITS.md`](public/images/CREDITS.md).
- **Product visuals**: every screenshot slot shows `public/screenshots/<name>.webp` if the file exists. Otherwise it shows a live mockup built from the app's own components (`components/landing/mockups/`) with the demo trip from `lib/demo.ts`, so the page never shows a broken image. The hero timeline is always live, because it plays a small "stop slides in, total ticks up" demo.
- **SEO**: page metadata, `app/opengraph-image.jpg` (regenerate with `npm run og-image`), `sitemap.xml`, `robots.txt`, and the privacy and terms pages `/privaatsus` and `/tingimused`.

### Real screenshots (optional, dev-only)

```bash
# 1. Create the demo account + "Lissabon & Sintra" trip in the Railway database
railway run env DEMO_PASSWORD='<long password>' npm run db:seed
# 2. Capture screenshots from the deployed app (one-time: npx playwright install chromium)
DEMO_PASSWORD='<same password>' npm run screenshots
# 3. Commit public/screenshots/*.webp and app/opengraph-image.jpg, then push
```

The script logs in as `tripline-demo` on `SCREENSHOT_BASE_URL` (defaults to `NEXT_PUBLIC_APP_URL`). It captures timeline, map, expanded stop, costs and share dialog at 1440×900, plus timeline and map at 390×844. It writes optimised WebP files and rebuilds the OG image. Playwright is a dev dependency only and isn't used by the production build.

## Project structure

```
app/
  (marketing)/        Landing page "/"
  (app)/              Product pages with the nav bar: login, trips, share/[token], demo, privaatsus, tingimused
  actions/            Server actions (all writes) – auth, stops, checklists, share, trips
  auth/signout/       Sign-out route
  sitemap.ts  robots.ts  opengraph-image.jpg
components/
  landing/            Landing sections, device frames, live mockups
  ui/                 NavBar, Card, PrimaryButton, Loader, Modal (sheet), Logo, DateSelect, TimeSelect
  trip/               TripWorkspace, Timeline, DayHeader, StopCard, StopForm,
                      PlaceSearch, MapView, Checklist, CostsSummary, ShareDialog …
lib/
  demo.ts             "Lissabon & Sintra" demo trip (for /demo and the landing mockups)
  motion.ts           Landing animation settings
  db.ts               Postgres pool + query helpers (DATABASE_URL)
  auth/               Password hashing, sessions, login rate limit, username rules
  access.ts           Single access gate: trip member or validated share token
  data.ts             Loaders for trips, stops, checklists
  i18n/               UI strings
db/
  migrations/         SQL migrations, applied automatically on start
  seed.sql            One demo trip
scripts/
  migrate.mjs         Applies pending migrations (runs before `next start`)
  seed.mjs            Loads db/seed.sql (+ demo account when DEMO_PASSWORD is set)
  screenshots.ts      Playwright product screenshots (dev-only)
  og-image.mjs        Builds app/opengraph-image.jpg
proxy.ts              Redirects to /login when there is no session cookie
```

### Security model

- The browser never talks to the database. Every read and write runs on the server, and every query uses parameters (`lib/db.ts`).
- All trip access goes through `resolveAccess` in `lib/access.ts`:
  - **Members** must be signed in and have a row in `trip_members`. Viewers can read. Editors and owners can write. Only owners manage share links and delete trips.
  - **Share-link visitors** need a token that exists, isn't revoked, belongs to this trip and has the right permission (view or edit).
  - Every query is then scoped to that trip id. Items and checklists are checked to belong to that trip.
- Foreign keys and check constraints in the schema back these rules up. For example, a stop's checklist must belong to the same trip.
- Notes are rendered as markdown with raw HTML disabled.

### Accounts

- Users register with a **username + password**. There is no email and nothing is ever sent.
- Passwords are hashed with **scrypt** (Node's built-in crypto, random salt per user).
- Signing in creates a random session token. The browser keeps it in an `httpOnly`, `SameSite=Lax` cookie (`Secure` in production). The database stores only its SHA-256 hash. Sessions last 30 days, and signing out deletes them.
- After 10 failed logins per username or IP in 15 minutes, login is blocked for the rest of that window. The counter lives in memory per instance, which is fine for a single Railway instance.
- **No self-service password reset.** To reset one, generate a hash on any machine with the repo checked out:
  ```bash
  node -e "const c=require('crypto');const s=c.randomBytes(16);c.scrypt(process.argv[1],s,64,{N:16384,r:8,p:1},(e,k)=>console.log(['scrypt',16384,8,1,s.toString('base64'),k.toString('base64')].join('\$')))" 'new-password'
  ```
  Then in Railway → Postgres → Data, run `update users set password_hash = '<output>' where username = '<name>';`.

---

## Setup & deploy

### 1. Railway project

1. In Railway, create a project from this GitHub repo (**New Project → Deploy from GitHub repo**).
2. Add a database: **+ New → Database → PostgreSQL**.
3. In the **app service → Variables**, add `DATABASE_URL` as a reference to the database: `${{Postgres.DATABASE_URL}}`. Railway's "Add reference" button does this for you.
4. Under **app service → Settings → Networking**, generate a domain.

On deploy, Railway runs `npm run build` (`next build`) and then `npm start`. The start command first runs `scripts/migrate.mjs`, which creates or updates the tables, and then `next start -p $PORT`. No manual SQL is needed. Every push to `main` deploys automatically.

### 2. Google Maps key

1. In Google Cloud Console, enable **Maps JavaScript API** and **Places API (New)**.
2. Create an API key. Restrict it to those two APIs, and under **Application restrictions → Websites** add `https://<your-railway-domain>/*`.
3. Optional: create a **Map ID** (vector, Advanced Markers) and set `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID`. Without it the app uses `DEMO_MAP_ID`, which works but is meant for development.

Without a Maps key the app still works. Places are entered by hand and the map tab shows a notice.

### 3. Environment variables (app service → Variables)

| Variable | Notes |
| --- | --- |
| `DATABASE_URL` | Reference to the Railway Postgres (`${{Postgres.DATABASE_URL}}`). **Server only** |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Referrer-restricted browser key |
| `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID` | Optional |
| `NEXT_PUBLIC_APP_URL` | e.g. `https://tripline.up.railway.app`. Used for share links |

`NEXT_PUBLIC_*` values are inlined at **build** time. If you change one, redeploy. See [`.env.example`](.env.example).

### 4. Demo data (optional)

Register once in the deployed app. Then load [`db/seed.sql`](db/seed.sql) in one of two ways:

- paste it into **Railway → Postgres → Data → Query**, or
- run `railway run npm run db:seed` with the Railway CLI linked to the app service.

It creates **"Lissabon & Sintra"**: a 4-day trip starting two weeks from today, with 13 stops, notes, a packing list and a Sintra list. The owner is the `tripline-demo` account if it exists, otherwise the earliest registered user. It also creates a read-only link at `/share/demo-lissabon-vaade-0001`. Without the database, the same trip is always viewable at **`/demo`**.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run build` | Production build. Run it before every push |
| `npm start` | Apply migrations, then start the production server on `$PORT` (defaults to 3000) |
| `npm run db:migrate` | Apply pending migrations only |
| `npm run db:seed` | Load the demo trip (`DEMO_PASSWORD=…` also creates the `tripline-demo` account) |
| `npm run screenshots` | Capture landing-page screenshots with Playwright (dev-only, see above) |
| `npm run og-image` | Rebuild the Open Graph image |
| `npm run typecheck` | TypeScript check only |

## Extending

The code is split so future features have an obvious home:

- **Budget tracking**: add a migration with a `category` column on `stops` and extend `lib/money.ts` and `CostsSummary`.
- **Real-time co-editing**: push changes with Postgres `LISTEN/NOTIFY` over Server-Sent Events, and merge them into `TripWorkspace` through the existing state setters.
- **Booking integrations**: add more fields to `stops` and a server action per provider.
- **Offline use**: `TripWorkspace` already holds the whole trip bundle on the client, so it can be cached and mutations queued.
- **English UI**: add `lib/i18n/en.ts` typed as `Dictionary` and switch it in `lib/i18n/index.ts`.
