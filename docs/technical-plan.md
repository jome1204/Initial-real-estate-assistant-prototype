# Real Estate Assistant Technical Plan

## Feasibility

The platform is feasible. The best implementation path is to separate the application into four systems:

1. Marketplace app for buyers, sellers, profiles, listings, saved homes, and payments.
2. Assistant orchestration API that handles messages, preference extraction, memory, ranking, and feedback.
3. Voice layer through ElevenLabs Conversational AI, connected to the same orchestration API.
4. Matching and notification jobs for new listings, inactivity follow-ups, and token-aware engagement.

The main complexity is not creating chat or listing screens. It is keeping voice sessions, profile memory, property search, Google Maps context, and token billing synchronized without surprising the user or overspending on AI calls.

## Recommended Stack

- Frontend: Next.js, TypeScript, Tailwind CSS or shadcn/ui.
- Backend: NestJS or Next.js API routes for a smaller first version.
- Database: PostgreSQL, Prisma ORM, pgvector for semantic listing and preference search.
- Auth: Google OAuth with Auth.js, Clerk, or Supabase Auth.
- File storage: S3-compatible storage for listing images.
- Voice: ElevenLabs Conversational AI session embedded in the web app.
- LLM: OpenAI Responses API for reasoning, extraction, ranking, and summaries.
- Maps: Google Maps Places API and Distance Matrix API.
- Payments: Stripe Checkout and webhook-backed token ledger.
- Jobs: Redis plus BullMQ for async matching and notifications.

## Core API

```txt
POST   /api/message
PATCH  /api/update_profile
GET    /api/suggestions
GET    /api/listings
POST   /api/listings
PATCH  /api/listings/:id
DELETE /api/listings/:id
POST   /api/voice/session
POST   /api/tokens/checkout
POST   /api/webhooks/stripe
```

## Database Tables

```txt
users
profiles
profile_memories
chat_sessions
chat_messages
listings
listing_images
saved_listings
listing_feedback
token_ledger
notifications
voice_sessions
```

## Matching Flow

1. User sends voice or text.
2. API validates token balance.
3. Assistant extracts structured preferences: location, budget, rooms, surface, lifestyle, surroundings, language, urgency.
4. Preferences are stored in profile memory.
5. Listings are filtered by hard constraints.
6. Remaining listings are ranked by fit score, feedback history, and semantic similarity.
7. API returns exactly three best matches with short reasoning.
8. User feedback updates the memory and reruns the match.

## Timeline Estimate

- Discovery and UX: 1 to 2 weeks.
- MVP marketplace, auth, listings, profile memory: 3 to 4 weeks.
- Assistant orchestration, recommendations, feedback loop: 3 to 4 weeks.
- ElevenLabs voice integration and bilingual tuning: 2 to 3 weeks.
- Maps, notifications, token payments: 2 to 3 weeks.
- QA, security, deployment, analytics: 2 weeks.

Estimated MVP total: 11 to 16 weeks depending on team size and how polished the first release must be.

## Cost Areas

- Hosting: web app, API, database, object storage, Redis.
- AI: LLM calls for conversation, extraction, summaries, ranking, and optional vision.
- Voice: ElevenLabs session minutes and generated audio.
- Maps: Places and Distance Matrix usage.
- Payments: Stripe processing fees.
- Operations: logging, monitoring, backups, and support tooling.

The token system should charge from an internal ledger before making expensive voice, LLM, maps, or image calls. That protects the business from usage spikes and gives users a clear balance.

## Limitations And Risks

- Voice agents need careful interruption handling, latency tuning, and fallback to text.
- Long-term memory must be summarized and structured; raw chat history alone becomes expensive and unreliable.
- Google Maps surroundings feedback is powerful but can become costly if every property triggers multiple distance calls.
- Image understanding should be scoped as a separate paid module because it adds vision model costs, privacy handling, and more complex storage rules.
- Real estate data quality matters. Weak listing metadata will produce weak AI recommendations.

## Next Production Step

Turn this prototype into a Next.js app, connect Google OAuth, create the PostgreSQL schema, and replace the local matching engine with real `/api/message`, `/api/suggestions`, and `/api/listings` endpoints.
