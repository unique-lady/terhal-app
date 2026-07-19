# Terhal (ترحال) — Travel Destination Matcher

A full-stack prototype: browse a curated destination catalog, filter it, and describe your
mood to an AI assistant that matches you to a real destination from the database.

## Tech Stack

| Layer      | Choice                                   | Why |
|------------|-------------------------------------------|-----|
| Frontend   | React 18 + Vite + Tailwind CSS            | Fast dev server, no build config to hand-roll, utility CSS keeps the custom design system consistent across components. |
| Backend    | Node.js + Express                          | Minimal, unopinionated, easy to read route-by-route. |
| Database   | SQLite via `better-sqlite3`                | Zero setup - no separate DB server to install for a prototype. Synchronous API keeps route handlers simple. Swap-to-Postgres notes below. |
| AI         | Anthropic Claude API (`@anthropic-ai/sdk`) | Tool-use (function calling) forces the model to answer through a fixed schema instead of free-text, so the frontend always gets clean, parseable data. |

Everything is plain JavaScript (no TypeScript) to keep the prototype easy to read end to end.

## Project Structure

```
terhal-app/
├── backend/
│   ├── db/
│   │   ├── database.js      # SQLite connection, schema, auto-seed on first boot
│   │   └── seedData.js      # 8 sample destinations
│   ├── routes/
│   │   ├── destinations.js  # GET /api/destinations (+ filters), GET /api/destinations/:id
│   │   └── chat.js          # POST /api/chat — the AI assistant
│   ├── middleware/errorHandler.js
│   ├── server.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/      # Navbar, Hero, TripsGrid, FilterBar, DestinationCard, ChatWidget, Footer
    │   ├── api/client.js    # fetch wrapper for the backend
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

## Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and set `ANTHROPIC_API_KEY` to a real key from
https://console.anthropic.com/settings/keys. The database file and its 8 seed
destinations are created automatically the first time you start the server.

```bash
npm run dev
# Terhal API running on http://localhost:4000
```

Verify it's up: `curl http://localhost:4000/api/health`

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
# open http://localhost:5173
```

That's it — the trips grid loads from the backend, and the chat bubble in the
bottom-right corner is live.

## How the database & filtering work

`destinations` is a single SQLite table (see `backend/db/database.js` for the full
schema): `name`, `country`, `iata_code`, `climate`, `vibe`, `budget`, `best_season`,
`description`, `image_url`, `latitude`, `longitude`.

`GET /api/destinations` accepts optional `climate`, `vibe`, `budget`, and `search`
query params, combined with `AND` using parameterized queries (no string
concatenation into SQL). `GET /api/destinations/filters` returns the distinct
values currently in the table so the frontend's filter dropdowns are always in
sync with real data instead of a hardcoded list.

## How the AI assistant works (`backend/routes/chat.js`)

This is the one AI feature in the app, and it's deliberately narrow:

1. On every request, the route pulls the **live** destination catalog straight
   from the database and inlines it into the system prompt. The assistant's
   knowledge can never drift from what's actually in the database.
2. The system prompt instructs Claude to act only as a destination-matcher:
   match mood/climate/vibe/budget language to catalog entries, never invent a
   destination, and decline to help with anything unrelated to trip matching
   (bookings, pricing, coding questions, etc.).
3. Instead of asking the model to "reply in JSON" (unreliable — models
   sometimes wrap it in prose or markdown fences), the request uses **forced
   tool use**: a `recommend_destinations` tool with a strict schema
   (`reply: string`, `destination_ids: integer[]`), and
   `tool_choice: { type: "tool", name: "recommend_destinations" }` forces
   Claude to answer only through that schema.
4. The backend never trusts the IDs blindly — it re-queries the database for
   the returned IDs before sending anything to the frontend, so the UI only
   ever renders real, current destination records.

Try it with the example from the brief: *"I love isolated and rainy places,
where should I go?"* — it should surface the Faroe Islands and/or the
Scottish Highlands, both tagged `Rainy` climates and `Isolated` vibes in the
seed data.

### Swapping in OpenAI instead

The chat route is intentionally self-contained. To use OpenAI's API instead,
replace the `anthropic.messages.create(...)` call in `backend/routes/chat.js`
with an OpenAI client call using their `tools` / forced `tool_choice`
equivalent, keeping the same `RECOMMEND_TOOL` JSON schema and the same
system-prompt logic in `buildSystemPrompt`.

## Design system

The UI leans on an airport/boarding-pass motif since the whole product is
about journeys: a dusk-indigo base (`#14213D`), amber departure-board accent
(`#E8A33D`), teal for climate/vibe tags (`#4FA8A0`), `Space Grotesk` for
display type, `Inter` for body copy, and `IBM Plex Mono` for data (airport
codes, coordinates, filter labels). Destination cards are styled as ticket
stubs with a perforated tear line, and the hero includes a live-style
departures board. Tokens live in `frontend/tailwind.config.js`.

## Moving this from prototype to production

- **Database**: swap `better-sqlite3` for `pg` + a real Postgres instance.
  The SQL in `routes/destinations.js` and `db/database.js` is close to
  standard SQL already; the main changes are connection setup and switching
  named params (`@field`) to positional (`$1`) if you use the `pg` package
  directly, or use an ORM (Prisma/Drizzle) for migrations.
- **Auth & rate limiting**: the `/api/chat` route calls a paid LLM API per
  request — add rate limiting (e.g. `express-rate-limit`) and, if this is
  public-facing, user auth before shipping.
- **Secrets**: `ANTHROPIC_API_KEY` must stay server-side (it already is —
  the frontend never sees it, it only talks to your own `/api/chat`).
- **Images**: sample data uses hotlinked Unsplash URLs for the prototype;
  replace with your own asset storage (S3/Cloudinary) in production.
- **Deployment**: frontend builds to static files (`npm run build` in
  `frontend/`) deployable to any static host (Vercel, Netlify, S3+CloudFront).
  Backend is a standard Node process deployable to Render, Fly.io, Railway,
  or a container on any cloud provider.
