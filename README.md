# EstatePilot AI

EstatePilot AI is a working browser prototype for a real estate assistant web application. It combines buyer search, seller listing, persistent buyer memory, token usage, voice input fallback, AI-style top-three matching, Google Maps links, notifications, and a production architecture plan.

## Run locally

Open `index.html` directly in a browser, or serve the folder from a local web server for better microphone support.

```powershell
node server.mjs
```

Then visit `http://localhost:4173`.

To use a different port:

```powershell
node server.mjs 4174
```

## Implemented in this prototype

- Buy flow with conversational assistant panel.
- Text input and browser speech recognition when available.
- Persistent user profile in `localStorage`.
- Token balance and recharge demo flow.
- Top-three property recommendations based on location, budget, rooms, features, saved listings, and negative feedback.
- Manual listing database search.
- Seller flow for publishing a property.
- Dashboard with preferences, notifications, and conversation history.
- Google Maps links generated from property location.
- Romanian and English prompt suggestions.

## Recommended production stack

- Frontend: Next.js, TypeScript, Tailwind CSS or shadcn/ui.
- Backend: NestJS or Next.js API routes.
- Database: PostgreSQL with Prisma and pgvector for listing/profile embeddings.
- Auth: Google OAuth through Auth.js, Clerk, or Supabase Auth.
- Voice: ElevenLabs Conversational AI for real voice agent sessions, with text fallback using the same `/api/message` endpoint.
- Maps: Google Maps Places API and Distance Matrix API.
- Storage: S3-compatible object storage for listing images.
- Payments: Stripe token packs with an internal token ledger.
- Jobs: Redis/BullMQ for new-listing matching, inactivity follow-ups, and notification triggers.

## Suggested API shape

```txt
POST /api/message
PATCH /api/update_profile
GET /api/suggestions
GET /api/listings
POST /api/listings
PATCH /api/listings/:id
DELETE /api/listings/:id
POST /api/tokens/checkout
POST /api/voice/session
```

## Notes for the full build

The hardest part is not the UI. It is keeping voice, memory, search, cost control, and real-time listing lookup synchronized. The production app should treat the assistant as an orchestrator:

1. Extract user preferences from every message.
2. Save durable profile memory and short chat summaries.
3. Query listings with structured filters first.
4. Use embeddings and ranking for nuanced lifestyle matches.
5. Return exactly three properties.
6. Collect feedback and refine until the buyer chooses a property.
7. Charge tokens for each LLM, voice, image, and maps operation through a ledger.

The image-understanding buyer feature should be quoted separately because it requires image storage, vision model calls, consent/privacy handling, and per-image cost tracking.
