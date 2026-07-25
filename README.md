# RecallLoop

Turn lecture content into a personalized, zero-effort spaced-repetition memory system. Upload a PDF, notes, or a
lecture recording; RecallLoop generates retrieval-practice questions and schedules reviews automatically across
every course you add, using a from-scratch SM-2 spaced-repetition engine.

See [`docs/REQUIREMENTS.md`](docs/REQUIREMENTS.md) for the full requirements document (use cases, features,
architecture, data model, and algorithms).

> **Note on transcription**: Audio transcription is mocked in this build (`DummyTranscriptionProvider` returns a
> canned sample transcript) instead of running real speech-to-text. See `src/lib/transcription/` - swap in a real
> provider there without touching anything else in the pipeline.

## Stack

- **Framework**: Next.js 16 (App Router), TypeScript (strict), Tailwind CSS v4, shadcn/ui (Radix)
- **Data**: Supabase (Postgres, Auth, Storage, Row Level Security)
- **AI**: Groq (question generation)
- **State**: TanStack Query (server state), Zustand (review session state)
- **Scheduling**: hand-rolled SM-2 implementation (`src/lib/sm2.ts`)

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Supabase project

1. Create a project at [supabase.com](https://supabase.com). RecallLoop can also share a Supabase project with
   another app - all of its tables, storage bucket, and the signup trigger are namespaced (`recallloop_profiles`,
   `recallloop-materials`, `on_auth_user_created_recallloop`, ...) specifically to avoid clashing with anything
   else already in the project.
2. Run the migration in [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql). This creates all
   tables, Row Level Security policies, the `recallloop-materials` storage bucket, and a trigger that creates a
   `recallloop_profiles` row on signup. Two ways to run it:
   - **SQL Editor (simplest)**: paste the file contents into the Supabase Dashboard's SQL editor and run it.
   - **CLI**: set `SUPABASE_DB_URL` in `.env.local` to your connection string (Project Settings -> Database), then
     run `npm run db:migrate`. If the direct `db.<ref>.supabase.co:5432` host fails to resolve (`ENOTFOUND`), your
     network likely lacks an IPv6 route - use the "Connection pooling" (Supavisor) string instead, e.g.
     `postgresql://postgres.<ref>:[PASSWORD]@aws-0-<region>.pooler.supabase.com:5432/postgres`.
3. Copy your project URL, anon key, and service role key from Project Settings -> API. Newer Supabase projects issue
   `sb_publishable_...` / `sb_secret_...` keys instead of legacy JWT anon/service-role keys - both formats work as
   drop-in values for `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY`.

### 3. Get a Groq API key

Create a free key at [console.groq.com/keys](https://console.groq.com/keys). Used for generating retrieval-practice
questions from uploaded material.

### 4. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `GROQ_API_KEY`.

### 5. Run the dev server

```bash
npm run dev
```

The app fails open (renders without auth) if Supabase env vars are missing, so you can preview the marketing page
before finishing setup - but course/review pages require a configured Supabase project.

### 6. (Optional) Seed the public demo account

```bash
npm run db:seed-demo
```

Creates (or resets) a `demo@recallloop.app` account with 3 courses, 6 materials, 18 concepts, and 36 questions with
review items spread across overdue, due-today, and future dates - so the "Try the live demo" button on the landing
and login pages drops visitors straight into a fully populated account. Safe to re-run any time to reset the demo
data back to its original state; it only ever touches that one account's courses (and everything that cascades from
them), identified by `DEMO_ACCOUNT_EMAIL`/`DEMO_ACCOUNT_PASSWORD` in `.env.local`.

## Project structure

```
src/
  app/                    Routes (App Router)
    (auth)/               Login / sign-up
    (dashboard)/          Authenticated shell: Today, Courses
  components/
    ui/                   shadcn/ui primitives
    layout/               Nav, providers
    modules/              Feature components (auth, courses, review)
  lib/
    actions/              Server Actions (mutations)
    queries/               Server-only data reads
    supabase/              Browser/server/admin Supabase clients + proxy
    transcription/          Swappable TranscriptionProvider (dummy for now)
    groq/                   Question generation
    sm2.ts                  Spaced-repetition engine
    ranking.ts              Cross-course "Today" queue ranking
    chunking.ts             Concept chunking for question generation
    processing.ts           Ingestion pipeline orchestration
  stores/                 Zustand stores (review session)
supabase/
  migrations/             SQL schema + RLS + storage policies
docs/
  REQUIREMENTS.md         Full requirements document
```

## Scripts

- `npm run dev` - start the dev server
- `npm run build` - production build
- `npm run start` - run the production build
- `npm run lint` - ESLint
- `npm run db:migrate` - apply `supabase/migrations/*.sql` using `SUPABASE_DB_URL`
