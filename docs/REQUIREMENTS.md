# RecallLoop — Product Requirements Document

Version 1.0 — MVP

## 1. Summary

RecallLoop turns raw lecture content (notes, PDFs, audio) into a personalized, zero-effort spaced-repetition memory system. The core insight: spaced repetition and active recall work, but almost nobody sticks with tools like Anki because *creating* the cards is tedious manual work. RecallLoop removes that friction entirely — upload material, the system generates retrieval-practice questions automatically, schedules reviews using a spaced-repetition algorithm, and adapts to what the student is actually getting wrong, across every course they've added.

> **Scope note on transcription**: For this build, audio transcription is a **dummy/mocked provider** — it returns a canned sample transcript instead of running real speech-to-text. The system is architected with a swappable `TranscriptionProvider` interface so a real engine (Whisper, Groq STT, etc.) can be dropped in later without changing any downstream code (chunking, question generation, scheduling all stay identical).

## 2. Goals and Non-Goals

### 2.1 Goals
- Eliminate manual flashcard creation — content upload is the only manual step.
- Generate genuine *retrieval-practice* questions (force recall), not recognition-based trivia (e.g. not simple multiple choice).
- Implement a real spaced-repetition scheduler (SM-2 based) that adapts per question based on performance.
- Aggregate and prioritize review across multiple courses in a single daily queue.
- Ship on a free-tier-friendly stack: Next.js, Supabase, Groq.

### 2.2 Non-Goals (for this MVP)
- Real audio transcription (explicitly deferred; dummy provider used instead).
- Collaboration/sharing between users.
- Mobile native apps (responsive web only).
- LLM-based automatic grading of free-text answers (MVP uses Anki-style self-rated confidence instead).
- Slide/image OCR ingestion.

## 3. Personas

- **The overloaded student** — juggling 3-5 courses, wants retention without the overhead of building study materials.
- **The self-learner** — working through recorded lectures or long-form notes outside a formal class, wants a lightweight review habit.

## 4. Use Cases

Each use case below includes actor, trigger, preconditions, main flow, edge cases, and acceptance criteria.

### UC-1: Create and manage courses
- **Actor**: Student
- **Trigger**: User wants to organize material by subject.
- **Preconditions**: User is authenticated.
- **Main flow**:
  1. User opens "Courses" and creates a course with a name and color.
  2. Course appears in the course list and is available as an upload target.
  3. User can rename, recolor, archive, or delete a course.
- **Edge cases**: Deleting a course cascades (or soft-deletes) its materials, concepts, questions, and review items. Archiving hides a course from the Today queue without deleting data.
- **Acceptance criteria**: A new course is immediately selectable during upload; deleting a course removes its items from the Today queue.

### UC-2: Upload material to a course
- **Actor**: Student
- **Trigger**: User has new lecture content to add.
- **Preconditions**: At least one course exists.
- **Main flow**:
  1. User selects a course and uploads a file: PDF, plain text/notes, or an audio file.
  2. File is stored in Supabase Storage; a `materials` row is created with `status = pending`.
  3. Processing pipeline (UC-3) kicks off asynchronously.
  4. UI shows material status (pending → processing → ready / failed).
- **Edge cases**: Unsupported file type is rejected client-side with a clear message. Oversized files are rejected with a size-limit message. Failed processing surfaces a retry action.
- **Acceptance criteria**: Every uploaded file gets a visible status; user is never left wondering if an upload "worked."

### UC-3: Process material into retrieval questions
- **Actor**: System (triggered by UC-2)
- **Trigger**: A material enters `pending` status.
- **Preconditions**: Material file/text is available.
- **Main flow**:
  1. **Extraction**: PDF → text via parser; plain text → used as-is; audio → `DummyTranscriptionProvider` returns a canned sample transcript (real file is retained in storage for future real STT).
  2. **Chunking**: Raw text is split into concept-sized chunks (bounded by length and semantic breaks like headings/paragraphs).
  3. **Question generation**: Each chunk is sent to Groq with a prompt engineered to produce free-recall and cloze-style retrieval questions (not recognition/trivia), each with a reference answer.
  4. Questions are persisted, linked to their concept/material/course; a `review_items` row is created per question with default SM-2 state.
  5. Material status is updated to `ready` (or `failed` with an error reason).
- **Edge cases**: Empty/garbled extracted text (e.g. scanned image PDF with no text layer) → material marked `failed` with a clear reason. Groq call failure → retry with backoff, then `failed`.
- **Acceptance criteria**: A successfully processed material yields at least one question per concept chunk, each answerable without seeing the source material.

### UC-4: View today's review queue
- **Actor**: Student
- **Trigger**: User opens the app / navigates to "Today."
- **Preconditions**: At least one review item exists with `due_at <= now`.
- **Main flow**:
  1. System computes the ranked queue (see §7 Ranking Spec) across all active courses.
  2. Queue is capped at a configurable daily limit (default 40).
  3. UI shows total due count, and a breakdown by course.
- **Edge cases**: No items due → empty state encouraging the user to upload more material or come back later. More items due than the cap → excess rolls to tomorrow (does not disappear, does not double count).
- **Acceptance criteria**: Queue composition matches the ranking spec exactly (verified by unit tests on the ranking function).

### UC-5: Run a review session
- **Actor**: Student
- **Trigger**: User starts reviewing from the Today queue.
- **Preconditions**: Queue is non-empty.
- **Main flow**:
  1. System shows one question at a time (source material/course hidden to force recall).
  2. User attempts to recall the answer mentally/in a scratch field, then reveals the reference answer.
  3. User self-rates recall confidence: **Again / Hard / Good / Easy**.
  4. System logs the rating and immediately applies the SM-2 update (UC-6), advancing to the next question.
  5. Session ends when the queue is empty; a summary screen shows counts by rating.
- **Edge cases**: User abandons mid-session → progress already logged for answered questions is preserved; remaining items stay due.
- **Acceptance criteria**: Every rating produces a persisted `review_logs` row and an updated `review_items` row before advancing.

### UC-6: Adaptive rescheduling (SM-2)
- **Actor**: System (triggered by UC-5)
- **Trigger**: A rating is submitted for a review item.
- **Main flow**: Apply the SM-2 formulas in §6 to update `easiness_factor`, `repetitions`, `interval_days`, and `due_at`.
- **Edge cases**: First-ever review of a question always uses default `EF = 2.5`, `repetitions = 0`.
- **Acceptance criteria**: Given the same starting state and rating sequence, the algorithm is deterministic and matches the documented formulas (unit-testable).

### UC-7: Cross-course prioritization
- **Actor**: System
- **Trigger**: Today queue is computed (UC-4).
- **Main flow**: Rank all due items using the composite ranking function in §7, ensuring no single course can monopolize the daily queue when others also have due items.
- **Acceptance criteria**: With items due across 3+ courses exceeding the daily cap, the resulting queue contains items from every course with due items, proportioned by the fairness rule.

### UC-8: Track progress
- **Actor**: Student
- **Trigger**: User opens a course detail page or a stats view.
- **Main flow**: System aggregates per-course and per-concept metrics: total questions, mastered vs. struggling (by easiness factor / repetitions), review streak, upcoming 7-day load.
- **Acceptance criteria**: Metrics update immediately after a review session completes.

## 5. Feature List

### 5.1 MVP (Phase 1 — built in this pass)
- Auth (Supabase email/password) with per-user data isolation (RLS).
- Course CRUD (create, rename, recolor, archive, delete).
- Material upload: PDF, plain text, audio (dummy transcript).
- Automatic extraction → chunking → question generation pipeline with visible status.
- Question types: free-recall short-answer and cloze deletion (no multiple choice, by design).
- Today queue aggregated across all courses with cross-course ranking.
- Review session UI: question → self-reveal → 4-button confidence rating.
- SM-2 based adaptive scheduling per question.
- Basic progress stats per course/concept.

### 5.2 Phase 2 (documented, not built now)
- Real transcription: swap `DummyTranscriptionProvider` for Whisper (self-hosted) or a hosted STT API behind the same interface.
- Vercel Cron nightly job to precompute/cache queues; optional email digest.
- LLM-assisted grading/hinting for free-text answers.
- Concept-mastery-driven adaptive regeneration of extra questions for weak spots.

### 5.3 Phase 3 (future)
- Slide/image OCR ingestion.
- Anki-compatible export/import.
- Mobile PWA with offline review.
- Sharing/collaboration on course decks.

## 6. Spaced Repetition Algorithm (SM-2)

Per-question state stored on `review_items`: `easiness_factor` (EF, float, default 2.5), `repetitions` (int, default 0), `interval_days` (int, default 0), `due_at` (timestamp).

Confidence buttons map to a quality score `q` (0-5 scale, SM-2 standard):
- Again → `q = 0`
- Hard → `q = 3`
- Good → `q = 4`
- Easy → `q = 5`

Update rules on each rating:

```
EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
EF' = max(1.3, EF')

if q < 3:
    repetitions = 0
    interval_days = 1
else:
    repetitions += 1
    if repetitions == 1:
        interval_days = 1
    elif repetitions == 2:
        interval_days = 6
    else:
        interval_days = round(previous_interval_days * EF')

due_at = now + interval_days days
```

This is the standard SM-2 algorithm (as used by Anki historically), implemented from scratch with no external dependency.

## 7. Cross-Course Ranking Spec

Given the set of all `review_items` with `due_at <= now` across all of a user's active (non-archived) courses, the Today queue is built as:

1. **Filter**: only items due now or overdue.
2. **Primary sort key**: days overdue, descending (most overdue first).
3. **Secondary sort key**: easiness factor, ascending (lower EF = weaker spot = higher priority).
4. **Fairness pass**: round-robin across courses so that if multiple courses have due items, each is represented before any course gets a second "round" of items — prevents one large course from crowding out smaller ones.
5. **Cap**: total items truncated to the user's daily review cap (default 40, configurable per profile). Items beyond the cap remain due and reappear (still overdue, still prioritized) the next time the queue is computed.

This logic lives in a single pure function (`lib/ranking.ts`) so it is independently unit-testable from the data layer.

## 8. System Architecture

### 8.1 High-level flow

```mermaid
flowchart LR
  Upload["Upload: PDF / Text / Audio"] --> Extract[Extraction Layer]
  Extract -->|PDF or text| RealExtract[Real text extraction]
  Extract -->|Audio| DummyTranscribe["Dummy TranscriptionProvider (canned transcript)"]
  RealExtract --> Chunk[Concept Chunking]
  DummyTranscribe --> Chunk
  Chunk --> QGen[Groq Question Generation]
  QGen --> DB[(Supabase Postgres)]
  DB --> Ranker[Cross-course Ranking Engine]
  Ranker --> TodayQueue[Today Review Queue]
  TodayQueue --> ReviewUI[Review Session UI]
  ReviewUI --> SM2[SM-2 Update]
  SM2 --> DB
```

### 8.2 Component responsibilities

- **Frontend**: Next.js 14+ (App Router), TypeScript strict, Tailwind CSS + shadcn/ui, TanStack Query for server-state caching, Zustand for local UI state (e.g. active review session state). Structure follows [SKILL.md](../SKILL.md): `components/ui`, `components/layout`, `components/modules`, `hooks/`, `utils/`, `styles/`.
- **Backend**: Next.js Route Handlers and Server Actions colocated with the app; Supabase for Postgres, Auth, Storage, and Row Level Security.
- **AI provider**: Groq (fast inference, generous free tier) for question generation from concept chunks.
- **Transcription provider**: Interface-based (`lib/transcription/provider.ts`) with a `DummyTranscriptionProvider` implementation. Real providers can be added later (e.g. `WhisperProvider`) and swapped via a single factory/config point.
- **Scheduling**: `lib/sm2.ts`, a pure, dependency-free implementation of the SM-2 formulas above.
- **Ranking**: `lib/ranking.ts`, a pure function implementing §7.
- **Background/async processing**: material processing (extraction → chunking → question generation) runs as an async server action triggered right after upload; a `status` field on `materials` drives UI polling/refetch via TanStack Query.
- **Cron (Phase 2)**: Vercel Cron for nightly queue precomputation / optional email digest — not required for MVP since the Today queue can be computed live.

### 8.3 Data model

- **recallloop_profiles**: `id`, `user_id`, `display_name`, `daily_review_cap` (default 40), `created_at`. Named with a `recallloop_` prefix (rather than plain `profiles`) since the Supabase project this ships against may be shared with other apps.
- **courses**: `id`, `user_id`, `name`, `color`, `is_archived`, `created_at`.
- **materials**: `id`, `course_id`, `type` (`pdf` \| `text` \| `audio`), `storage_url`, `raw_text`, `status` (`pending` \| `processing` \| `ready` \| `failed`), `error_reason`, `created_at`.
- **concepts**: `id`, `material_id`, `course_id`, `title`, `summary`, `order`.
- **questions**: `id`, `concept_id`, `course_id`, `material_id`, `question_text`, `answer_text`, `type` (`recall` \| `cloze`), `created_at`.
- **review_items**: `id`, `user_id`, `question_id`, `course_id`, `easiness_factor`, `repetitions`, `interval_days`, `due_at`, `last_reviewed_at`, `created_at`.
- **review_logs**: `id`, `review_item_id`, `quality`, `reviewed_at`.

All tables carry `user_id` (directly or via join) and are protected by Row Level Security policies scoping every read/write to `auth.uid()`.

### 8.4 API surface (Route Handlers / Server Actions)

- Courses: create / list / update / archive / delete.
- Materials: upload (returns signed storage URL + creates `pending` row) / list by course / get status.
- Processing: internal server action invoked post-upload — extract → chunk → generate questions → create review items → set status.
- Reviews: get today's queue (ranked) / submit a rating for a review item (applies SM-2, logs the attempt).
- Stats: get per-course/per-concept aggregates.

## 9. Non-Functional Requirements

- **Security**: Supabase RLS on every table; signed URLs for storage access; no cross-user data leakage.
- **Performance**: Question generation per material should complete within a few seconds per chunk (Groq's fast inference makes this feasible); Today queue computation must be sub-second for realistic data volumes (hundreds of due items).
- **Reliability**: Every async step (extraction, generation) has an explicit status and failure reason surfaced to the user, with a retry action.
- **Cost**: Entire stack fits free tiers (Supabase free tier, Groq free tier, Vercel hobby, no paid transcription).
- **Accessibility**: WCAG AA color contrast, full keyboard navigation for the review session (rate via keyboard shortcuts), semantic HTML throughout.
- **Extensibility**: Transcription is provider-abstracted specifically so Phase 2 can add real STT with zero changes to chunking/question-generation/scheduling code.

## 10. Roadmap Summary

- **Phase 1 (this build)**: Everything in §5.1 — a fully working zero-effort loop from upload to adaptive review, with mocked transcription.
- **Phase 2**: Real transcription, digest cron/email, LLM-assisted grading, adaptive regeneration for weak concepts.
- **Phase 3**: OCR ingestion, Anki export, PWA/offline, sharing.
