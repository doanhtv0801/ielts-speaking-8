# IELTS Speaking 8.0 — Mission365

An AI IELTS Speaking coach, not a question bank. The whole product is built around one
loop:

```
Question → Think → Speak → Record → Transcribe → Analyze → Score → Correct → Upgrade → Speak Again → Compare → Improve
```

This repository is the **Phase 1 MVP**: the core loop above, working end-to-end, with a
production-shaped architecture (typed data model, provider abstractions, validated AI
output, auth, seed data) so Phase 2/3 features (Mission365, Mock Test, AI Examiner,
Pronunciation Lab, Error Bank, Collocations) can be added without rewrites. Their nav
entries already exist in the sidebar as "Soon" placeholders describing what's coming.

## What's implemented

- Auth (Auth.js v5, credentials + bcrypt), onboarding (target band, current band, exam
  date, daily study time, weakest skill, preferred topics)
- Dashboard: current estimated band (Fluency / Lexical / Grammar / Pronunciation),
  progress to target, streak, speaking time today, weaknesses, today's mission, recent
  scores
- Practice (Part 1): question bank browsing by topic, in-browser audio recording +
  live transcription, editable transcript
- AI evaluation: structured, Zod-validated JSON (band scores, sentence-level issues,
  corrected answer, Band 8 upgrade, useful expressions, weaknesses, next focus)
- Color-coded transcript highlighting (grammar / vocabulary / filler / good / Band 8)
  with hover explanations
- Corrected Answer + Band 8 Answer compare view, with tap-to-learn expressions and
  "Save to Vocabulary"
- Try Again → Attempt Comparison (score deltas, improvements, still-to-improve)
- Vocabulary Bank (active vs passive, mastery level)
- Progress page: band-over-time chart (7/30/90/all), streak & totals, "Road to Band 8"
- Seed data: 15 topics, ~90 Part 1 questions, 15 Part 2 cue cards, ~60 Part 3 questions,
  ~60 vocabulary/collocation entries, plus a fully-populated demo account

## What's intentionally deferred (Phase 2/3)

Mission365's 365-mission scheduler, full Mock Test mode, AI Examiner (live conversational
follow-ups), Pronunciation Lab / Shadowing, Error Bank aggregation, Collocations browser,
Weekly Report, Topic Mastery, Skill Radar, gamification (XP levels/achievements UI). The
database schema already has stable tables for all of these (`missions`, `mock_tests`,
`collocations`, `error_records`, `weekly_reports`, `achievements`, …) — see
`src/lib/db/schema.ts` — so adding the UI later doesn't require new migrations for most
of it.

## Tech stack

Next.js 16 (App Router, Turbopack), TypeScript (strict), Tailwind CSS v4, hand-built
shadcn-style UI components (Radix primitives + CVA — the `shadcn` CLI registry wasn't
reachable from this sandbox, so components in `src/components/ui` were authored
directly in the same pattern), Drizzle ORM + PostgreSQL, Auth.js v5, Zod, Recharts,
Sonner.

**Why Drizzle instead of Prisma:** the spec allows either. Prisma's CLI downloads native
query/schema-engine binaries from `binaries.prisma.sh` at install/migrate time, which
this build environment's network allowlist blocks. Drizzle Kit is pure TypeScript/JS —
no binary downloads — and works identically against local Postgres, Neon, or Supabase.
If you have unrestricted network access and prefer Prisma, the schema in
`src/lib/db/schema.ts` maps 1:1 to the tables described in the product spec and would
port over directly.

## Getting started

```bash
npm install
cp .env.example .env   # then fill in DATABASE_URL at minimum
npm run db:push        # creates tables from src/lib/db/schema.ts
npm run db:seed         # idempotent — safe to re-run
npm run dev
```

Log in with the seeded demo account: **demo@ielts8.com / demo12345** — it already has
attempt history, a streak, and saved vocabulary so the dashboard isn't empty on first
look. Or register a new account and go through onboarding.

### Database

Any Postgres works — local, [Neon](https://neon.tech), or [Supabase](https://supabase.com).
This sandbox used a local Postgres instance for development:

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ielts_speaking"
```

To switch to Neon or Supabase, replace `DATABASE_URL` in `.env` with the connection
string from that provider and re-run `npm run db:push` (or `db:generate` +
`db:migrate` if you'd rather use versioned migration files instead of `push`). No code
changes needed — `src/lib/db/index.ts` uses the standard `pg` driver, which both
providers support over their pooled TCP endpoint.

### AI / Speech / TTS providers

All three are behind explicit interfaces so a real provider is a config change, not a
rewrite:

| Env var | Values | Default | Where |
|---|---|---|---|
| `AI_PROVIDER` | `demo` \| `claude` | `demo` | `src/lib/ai/index.ts` |
| `STT_PROVIDER` | `demo` \| `whisper` \| `browser` | `demo` | `src/lib/speech/index.ts` |
| `TTS_PROVIDER` | `browser` | `browser` | `src/lib/tts/index.ts` |

- **`AI_PROVIDER=demo`** (`DemoAIProvider`) is a genuine, deterministic rule-based
  evaluator — not a stub. It detects real ESL error patterns (adverb placement, double
  comparatives, subject-verb agreement, filler/repetition), rewrites the answer, and
  produces a natural Band 8 upgrade, all from the actual transcript. It's what makes the
  whole loop testable with zero API keys.
- **`AI_PROVIDER=claude`** (`ClaudeAIProvider`) calls the real Anthropic API and validates
  the response against the same Zod schema (`src/lib/ai/types.ts`) the demo provider
  satisfies — set `ANTHROPIC_API_KEY` to activate it.
- **Speech-to-text** defaults to the browser's Web Speech API (`useAudioRecorder` in
  `src/hooks/use-audio-recorder.ts`) — live, free, no server round-trip, and it's what
  the practice flow uses by default. `STT_PROVIDER=whisper` (needs `OPENAI_API_KEY`)
  is wired up server-side in `src/lib/speech/whisper-provider.ts` for when you want
  server-side transcription instead (e.g. browsers without Speech API support).
- **Text-to-speech** is `browser`-only in this build (client-side `SpeechSynthesis`,
  used for question/vocabulary audio) — `src/lib/tts/types.ts` defines the interface a
  real provider (ElevenLabs, Azure, Google) would implement later.

### Known simplifications (by design, for MVP scope)

- Recorded audio is kept client-side only (for replay) and is **not uploaded to blob
  storage** — `speaking_attempts.audio_url` exists in the schema for when that's added
  (S3/R2/Supabase Storage), but nothing writes to it yet. Evaluation currently runs on
  the transcript only.
- Rolling band estimates use simple exponential smoothing
  (`src/lib/data/record-attempt.ts`) rather than a dedicated analytics pipeline — enough
  to keep the headline band from swinging wildly on a single attempt, upgradeable later.
- Pronunciation scoring is honestly `null` until a real audio-analysis provider is wired
  in (see `PronunciationFeedback.fromAudioAnalysis`) — the UI always shows "Needs audio
  analysis" rather than fabricating a number.
- No payment/plan gating, rate limiting, or per-user AI usage caps yet — sections 61/62
  of the spec (auth protection, input validation, server-only AI calls) are followed;
  usage-tracking tables and daily limits are the natural Phase 2 addition once there's a
  real cost to bound.

## Architecture notes

- **Server-only AI/DB access.** All AI evaluation and database writes happen in Route
  Handlers (`src/app/api/**`) or Server Components — never in client code, so API keys
  and the database connection string never reach the browser.
- **Validated AI contract.** `EvaluationResultSchema` (Zod) is the single source of truth
  for what an evaluation looks like; every provider's output is parsed through it before
  it touches the database, so a malformed LLM response fails loudly instead of silently
  corrupting data.
- **Estimated, not official.** Every band score in the UI is labeled "Estimated" with a
  tooltip clarifying it's an AI-generated practice estimate, not an official IELTS
  result (spec section 47) — enforced by convention in the UI copy, not a technical
  constraint, so keep it in mind when adding new score displays.
- **Data model.** See `src/lib/db/schema.ts` for the full schema (22 tables). Core loop
  tables: `users`, `user_profiles`, `topics`, `questions`, `speaking_attempts`,
  `transcripts`, `speaking_evaluations`, `vocabulary`, `user_vocabulary`,
  `daily_practice_logs`.

## Project structure

```
src/
  app/
    (app)/                 authenticated shell (sidebar + mobile nav) + all main pages
    login/ register/ onboarding/   public auth flow
    api/                    route handlers (auth, attempts, onboarding, vocabulary)
  components/
    ui/                      hand-built shadcn-style primitives
    layout/                  sidebar, topbar, mobile bottom nav
    dashboard/ practice/ vocabulary/ progress/   feature components
  hooks/
    use-audio-recorder.ts    MediaRecorder + Web Speech API
  lib/
    ai/                      AIProvider interface, DemoAIProvider, ClaudeAIProvider
    speech/                  SpeechToTextProvider interface + implementations
    tts/                     TextToSpeechProvider interface
    db/                      Drizzle schema, client, seed script + seed data
    data/                    typed query functions (one file per feature area)
    validations/             Zod input schemas for API routes
    transcript-analysis.ts   deterministic fluency metrics (WPM, fillers, pauses)
```

## Scripts

```bash
npm run dev          # start dev server (Turbopack)
npm run build        # production build
npm run db:push       # push schema.ts to the database (dev-friendly, no migration files)
npm run db:generate   # generate versioned SQL migration files instead
npm run db:migrate    # apply generated migrations
npm run db:studio     # Drizzle Studio — browse/edit data in the browser
npm run db:seed       # idempotent seed (topics/questions/vocabulary + demo account)
```
