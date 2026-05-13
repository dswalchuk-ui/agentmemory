# website-travel

An AI-planned travel booking prototype. Type vacation ideas, get a full itinerary with mock prices and one YouTube video embed per day, click "Book this trip" for a fake confirmation.

## Run

```
cd website-travel
cp .env.example .env.local         # fill ANTHROPIC_API_KEY (and optionally Amadeus / YouTube keys)
npm install
npm run dev
```

Open http://localhost:3210.

## Stack

- Next.js 16 + React 19 (App Router)
- TypeScript strict
- Tailwind CSS v4
- `@anthropic-ai/sdk` with `claude-opus-4-7`, forced tool_use for structured itineraries, SSE streaming
- YouTube Data API v3 with nocookie embed fallback
- Amadeus Self-Service flight pricing (optional, sandbox by default)
- In-memory store (no DB) — itineraries vanish on restart

## Real flight pricing (optional)

Flights are mock-priced by Claude unless Amadeus credentials are set.

1. Sign up at https://developers.amadeus.com (free)
2. Create a "Self-Service" application — copy the API Key and API Secret
3. In `.env.local`:
   ```
   AMADEUS_CLIENT_ID=<your key>
   AMADEUS_CLIENT_SECRET=<your secret>
   AMADEUS_ENV=test
   ```

When enabled, the server asks Claude to emit IATA codes for every flight, then queries Amadeus Flight Offers in parallel and overwrites the price. Flights priced live get a small **LIVE** badge in the UI. Any flight that fails to price falls back silently to Claude's mock value.

The free `test` environment returns sandbox data — pricing is realistic but not bookable. Switch to `production` only with a paid Amadeus plan.

## Out of scope

Real booking/checkout, payment, auth, persistence, tests.
