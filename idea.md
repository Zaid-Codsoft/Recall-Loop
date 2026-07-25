The idea: RecallLoop — turns raw lecture content into a personalized, zero-effort memory system

The real problem, specifically: Spaced repetition and active recall are the two most scientifically proven ways to actually retain material (this isn't opinion — it's well-established learning science). Tools like Anki and Quizlet exist and work. But almost nobody actually uses them consistently, because making the flashcards is tedious manual work on top of already being busy — and that friction kills adoption before the benefit ever kicks in. This is the real unsolved problem: not "does spaced repetition work" (proven), but "why doesn't anyone actually do it" (friction). Nobody's closed that gap well.

The fix: remove the manual card-creation step entirely. Student uploads or records a lecture (audio, slides, PDF notes) → system auto-generates retrieval-practice questions from the actual content → schedules review sessions using spaced-repetition timing → adapts based on what the student gets wrong, weighting review toward weak spots, automatically, across every course they've added — no manual flashcard writing, ever.

Why this is genuinely unsolved, not just "another study app":

RemNote, Anki, Quizlet all require the student to build the content. That's the exact friction point causing the tool to get abandoned after week two.
Otter.ai / Notion AI summarize lectures but stop there — summary isn't retention, it's just re-reading in shorter form, which the learning science is clear doesn't work nearly as well as active recall.
Nobody's chained ingestion → auto-generated retrieval questions → adaptive spaced scheduling into one zero-effort loop. Each piece exists somewhere; the combination, done well, doesn't.

Why it's technically real, not a wrapper:

Content ingestion pipeline — audio transcription (Whisper, free/self-hosted — you already scoped this for the translation idea), PDF/slide text extraction, cleaning noisy lecture transcripts into structured concept chunks.
Question generation that's actually good — generating retrieval-practice questions (not just fill-in-the-blank trivia) that force genuine recall rather than recognition is a real prompt-engineering and content-structuring problem, not a one-liner.
Spaced repetition scheduling algorithm — implementing something like the SM-2 algorithm (what Anki itself uses) or a simplified variant, adapted to weight review frequency based on per-concept performance, not just per-card.
Cross-course prioritization logic — when a student has 4 courses running, deciding what to surface today for review is a real scheduling/ranking problem, not trivial.
Stack (free tier)
Next.js + Supabase — your established base
Whisper (self-hosted or free-tier API) — lecture audio transcription
Groq — question generation from transcribed/extracted content
Spaced repetition logic — build your own lightweight SM-2 implementation (well-documented algorithm, straightforward to implement, no library dependency needed)
Vercel Cron — daily digest of "here's what to review today"
MVP scope
Upload a lecture recording or notes (PDF/text) for one course
System transcribes/extracts, auto-generates a set of retrieval questions
Student does a quick review session — answers, marks confidence
System schedules next review per question using spaced-repetition timing, weighted by performance
Daily "today's reviews" screen, aggregated across all uploaded material