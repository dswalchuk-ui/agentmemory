# website-travel

An AI-planned travel booking prototype. Type vacation ideas, get a full itinerary with mock prices and one YouTube video embed per day, click "Book this trip" for a fake confirmation.

## Run

```
cd website-travel
cp .env.example .env.local         # fill ANTHROPIC_API_KEY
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
- In-memory store (no DB) — itineraries vanish on restart

## Out of scope

Real booking APIs, payment, auth, persistence, tests.
