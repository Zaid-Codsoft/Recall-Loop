// Seeds (or resets) the public "Try the demo" account with a handful of
// realistic courses, materials, concepts, questions, and review items so a
// visitor gets a fully populated experience with zero setup.
//
// Usage: npm run db:seed-demo
// Reads Supabase credentials + demo credentials from .env.local.

import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const DEMO_EMAIL = process.env.DEMO_ACCOUNT_EMAIL ?? "demo@recallloop.app";
const DEMO_PASSWORD = process.env.DEMO_ACCOUNT_PASSWORD ?? "RecallLoopDemo!23";

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Check .env.local.");
  process.exit(1);
}

const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

// One entry per question slot within a course (12 questions/course). Mixes
// brand-new, overdue, due-today, and mastered/future cards so the "Today"
// queue, course stats, and struggling/mastered buckets all have real data.
const REVIEW_PATTERNS = [
  { repetitions: 0, ef: 2.5, intervalDays: 0, dueOffsetMs: -1 * HOUR_MS, reviewed: false },
  { repetitions: 1, ef: 1.8, intervalDays: 1, dueOffsetMs: -3 * DAY_MS, reviewed: true },
  { repetitions: 2, ef: 2.3, intervalDays: 3, dueOffsetMs: -2 * HOUR_MS, reviewed: true },
  { repetitions: 4, ef: 2.8, intervalDays: 15, dueOffsetMs: 6 * DAY_MS, reviewed: true },
  { repetitions: 2, ef: 2.1, intervalDays: 4, dueOffsetMs: -1 * DAY_MS, reviewed: true },
  { repetitions: 1, ef: 2.4, intervalDays: 2, dueOffsetMs: -0.5 * HOUR_MS, reviewed: true },
  { repetitions: 3, ef: 2.5, intervalDays: 8, dueOffsetMs: 3 * DAY_MS, reviewed: true },
  { repetitions: 1, ef: 1.7, intervalDays: 1, dueOffsetMs: -5 * DAY_MS, reviewed: true },
  { repetitions: 5, ef: 2.9, intervalDays: 21, dueOffsetMs: -1 * HOUR_MS, reviewed: true },
  { repetitions: 3, ef: 2.6, intervalDays: 12, dueOffsetMs: 9 * DAY_MS, reviewed: true },
  { repetitions: 0, ef: 2.5, intervalDays: 1, dueOffsetMs: -6 * HOUR_MS, reviewed: false },
  { repetitions: 4, ef: 2.7, intervalDays: 10, dueOffsetMs: 2 * DAY_MS, reviewed: true },
];

const COURSES = [
  {
    name: "Introduction to Psychology",
    color: "#6366f1",
    materials: [
      {
        title: "Lecture 3 - Memory & Cognition",
        type: "text",
        concepts: [
          {
            title: "Working Memory",
            summary: "The limited-capacity system that holds and manipulates information over short periods.",
            questions: [
              {
                type: "recall",
                question_text: "What is the typical capacity of working memory, according to Miller's classic estimate?",
                answer_text: "About 7 (plus or minus 2) chunks of information.",
              },
              {
                type: "cloze",
                question_text:
                  "Working memory is often modeled as having a limited ______ and duration, distinguishing it from long-term memory.",
                answer_text: "capacity",
              },
            ],
          },
          {
            title: "Long-Term Memory Encoding",
            summary: "How information is transferred from working memory into durable long-term storage.",
            questions: [
              {
                type: "recall",
                question_text: "What encoding strategy links new information to existing knowledge to improve long-term retention?",
                answer_text: "Elaborative rehearsal (elaborative encoding).",
              },
              {
                type: "cloze",
                question_text:
                  "The ______ effect describes how information tied to personal meaning is remembered better than isolated facts.",
                answer_text: "self-reference",
              },
            ],
          },
          {
            title: "The Forgetting Curve",
            summary: "Ebbinghaus's model of how memory retention decays over time without reinforcement.",
            questions: [
              {
                type: "recall",
                question_text: "Who first plotted the forgetting curve, and what did it show about memory decay over time?",
                answer_text:
                  "Hermann Ebbinghaus; it showed memory retention drops sharply soon after learning, then levels off.",
              },
              {
                type: "cloze",
                question_text:
                  "Spaced repetition combats the forgetting curve by reviewing material right before it would otherwise be ______.",
                answer_text: "forgotten",
              },
            ],
          },
        ],
      },
      {
        title: "Chapter 5 - Behavioral Conditioning",
        type: "pdf",
        concepts: [
          {
            title: "Classical Conditioning",
            summary: "Learning through association between a neutral stimulus and an unconditioned stimulus.",
            questions: [
              {
                type: "recall",
                question_text: "In Pavlov's experiment, what originally neutral stimulus became a conditioned stimulus?",
                answer_text: "The bell (tone) that was paired with food.",
              },
              {
                type: "cloze",
                question_text:
                  "In classical conditioning, the response elicited by the unconditioned stimulus before learning occurs is called the ______ response.",
                answer_text: "unconditioned",
              },
            ],
          },
          {
            title: "Operant Conditioning",
            summary: "Learning through consequences: reinforcement increases behavior, punishment decreases it.",
            questions: [
              {
                type: "recall",
                question_text:
                  "Who developed operant conditioning and the concept of reinforcement shaping behavior through consequences?",
                answer_text: "B. F. Skinner.",
              },
              {
                type: "cloze",
                question_text: "Removing an unpleasant stimulus to increase a behavior's frequency is called ______ reinforcement.",
                answer_text: "negative",
              },
            ],
          },
          {
            title: "Reinforcement Schedules",
            summary: "Patterns of delivering reinforcement that affect the rate and persistence of behavior.",
            questions: [
              {
                type: "recall",
                question_text:
                  "Which reinforcement schedule produces the highest, most consistent response rate: fixed-ratio or variable-ratio?",
                answer_text: "Variable-ratio.",
              },
              {
                type: "cloze",
                question_text: "A ______ schedule reinforces a behavior after a set number of responses every time.",
                answer_text: "fixed-ratio",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    name: "Data Structures & Algorithms",
    color: "#10b981",
    materials: [
      {
        title: "Lecture 7 - Hash Tables",
        type: "text",
        concepts: [
          {
            title: "Hash Functions",
            summary: "Functions that map keys to array indices for constant-time average lookups.",
            questions: [
              {
                type: "recall",
                question_text: "What property should a good hash function have with respect to input distribution?",
                answer_text: "It should distribute keys uniformly across the hash table to minimize collisions.",
              },
              {
                type: "cloze",
                question_text: "A hash function maps keys of arbitrary size to a fixed-size range of ______.",
                answer_text: "indices (buckets)",
              },
            ],
          },
          {
            title: "Collision Resolution",
            summary: "Strategies for handling two keys that hash to the same bucket.",
            questions: [
              {
                type: "recall",
                question_text: "Name the two main strategies for resolving hash collisions.",
                answer_text:
                  "Chaining (separate linked lists per bucket) and open addressing (probing for the next free slot).",
              },
              {
                type: "cloze",
                question_text:
                  "In ______ addressing, when a collision occurs the table probes subsequent slots until it finds an empty one.",
                answer_text: "open",
              },
            ],
          },
          {
            title: "Load Factor & Resizing",
            summary: "The ratio of entries to table size, and how it triggers rehashing.",
            questions: [
              {
                type: "recall",
                question_text: "What is the load factor of a hash table, and why does it matter?",
                answer_text:
                  "The ratio of stored entries to table size; a high load factor increases collision likelihood and degrades performance.",
              },
              {
                type: "cloze",
                question_text:
                  "Most hash table implementations trigger a ______ (resize + rehash) once the load factor crosses a threshold like 0.75.",
                answer_text: "resize",
              },
            ],
          },
        ],
      },
      {
        title: "Lecture 9 - Graph Traversal",
        type: "audio",
        concepts: [
          {
            title: "Breadth-First Search",
            summary: "Level-by-level graph traversal using a queue.",
            questions: [
              {
                type: "recall",
                question_text: "What data structure does BFS use to track which nodes to visit next?",
                answer_text: "A queue (FIFO).",
              },
              {
                type: "cloze",
                question_text:
                  "BFS explores a graph level by level, making it ideal for finding the ______ path in an unweighted graph.",
                answer_text: "shortest",
              },
            ],
          },
          {
            title: "Depth-First Search",
            summary: "Graph traversal that explores as far as possible before backtracking.",
            questions: [
              {
                type: "recall",
                question_text: "What data structure (explicit or via recursion) does DFS rely on?",
                answer_text: "A stack (or the call stack via recursion).",
              },
              {
                type: "cloze",
                question_text: "DFS explores as far as possible along a branch before ______.",
                answer_text: "backtracking",
              },
            ],
          },
          {
            title: "Topological Sort",
            summary: "Ordering the vertices of a DAG so every edge points forward.",
            questions: [
              {
                type: "recall",
                question_text: "What type of graph is required for a topological sort to exist?",
                answer_text: "A directed acyclic graph (DAG).",
              },
              {
                type: "cloze",
                question_text:
                  "Topological sort orders vertices so that every directed edge goes from an earlier vertex to a ______ one.",
                answer_text: "later",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    name: "Organic Chemistry I",
    color: "#f59e0b",
    materials: [
      {
        title: "Chapter 2 - Alkanes & Nomenclature",
        type: "pdf",
        concepts: [
          {
            title: "IUPAC Naming Rules",
            summary: "The systematic rules for naming alkanes based on their longest carbon chain.",
            questions: [
              {
                type: "recall",
                question_text: "In IUPAC nomenclature, how do you choose the parent chain of an alkane?",
                answer_text: "The longest continuous carbon chain containing the most substituents.",
              },
              {
                type: "cloze",
                question_text: "The suffix ______ indicates a saturated hydrocarbon (alkane) in IUPAC naming.",
                answer_text: "-ane",
              },
            ],
          },
          {
            title: "Structural Isomers",
            summary: "Compounds sharing a molecular formula but differing in atom connectivity.",
            questions: [
              {
                type: "recall",
                question_text: "What are structural isomers?",
                answer_text: "Compounds with the same molecular formula but different connectivity of atoms.",
              },
              {
                type: "cloze",
                question_text: "Butane and isobutane are structural ______ of each other, both with formula C4H10.",
                answer_text: "isomers",
              },
            ],
          },
          {
            title: "Boiling Point Trends",
            summary: "How chain length and branching affect intermolecular forces and boiling point.",
            questions: [
              {
                type: "recall",
                question_text: "Why do branched alkanes generally have lower boiling points than their straight-chain isomers?",
                answer_text: "Branching reduces surface area contact, weakening van der Waals forces between molecules.",
              },
              {
                type: "cloze",
                question_text: "Boiling point of alkanes increases with chain length because of stronger ______ ______ forces.",
                answer_text: "van der Waals",
              },
            ],
          },
        ],
      },
      {
        title: "Lecture 4 - Reaction Mechanisms",
        type: "text",
        concepts: [
          {
            title: "Nucleophilic Substitution (SN1/SN2)",
            summary: "Two mechanisms by which a nucleophile replaces a leaving group.",
            questions: [
              {
                type: "recall",
                question_text: "What is the key difference between SN1 and SN2 reaction kinetics?",
                answer_text:
                  "SN1 is unimolecular (rate depends only on substrate); SN2 is bimolecular (rate depends on substrate and nucleophile).",
              },
              {
                type: "cloze",
                question_text:
                  "SN2 reactions proceed via backside attack, causing an inversion of ______ at the reaction center.",
                answer_text: "configuration",
              },
            ],
          },
          {
            title: "Elimination Reactions",
            summary: "Reactions that remove a leaving group and a hydrogen to form a double bond.",
            questions: [
              {
                type: "recall",
                question_text: "What is the main product type formed by an E2 elimination reaction?",
                answer_text: "An alkene, formed by removing a leaving group and a beta-hydrogen in a single concerted step.",
              },
              {
                type: "cloze",
                question_text:
                  "Zaitsev's rule predicts that the more ______ (more substituted) alkene is the major elimination product.",
                answer_text: "stable",
              },
            ],
          },
          {
            title: "Carbocation Stability",
            summary: "Why more substituted carbocations are more stable reaction intermediates.",
            questions: [
              {
                type: "recall",
                question_text: "Rank carbocation stability from most to least stable: tertiary, secondary, primary.",
                answer_text: "Tertiary > secondary > primary.",
              },
              {
                type: "cloze",
                question_text:
                  "Carbocations are stabilized by ______ donation from adjacent alkyl groups (hyperconjugation and inductive effects).",
                answer_text: "electron",
              },
            ],
          },
        ],
      },
    ],
  },
];

async function findOrCreateDemoUser() {
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: "Demo Student" },
  });

  if (!createError) {
    console.log(`Created demo auth user (${DEMO_EMAIL}).`);
    return created.user.id;
  }

  if (!/already been registered|already exists/i.test(createError.message)) {
    throw createError;
  }

  console.log(`Demo auth user already exists (${DEMO_EMAIL}), reusing it.`);
  let page = 1;
  const perPage = 200;
  for (;;) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) throw error;
    const match = data.users.find((u) => u.email?.toLowerCase() === DEMO_EMAIL.toLowerCase());
    if (match) return match.id;
    if (data.users.length < perPage) break;
    page += 1;
  }
  throw new Error(`Could not find demo user ${DEMO_EMAIL} after createUser reported it already exists.`);
}

async function main() {
  const userId = await findOrCreateDemoUser();

  const { error: profileError } = await admin
    .from("recallloop_profiles")
    .upsert({ user_id: userId, display_name: "Demo Student", daily_review_cap: 60 }, { onConflict: "user_id" });
  if (profileError) throw profileError;

  console.log("Clearing previous demo data...");
  const { error: deleteError } = await admin.from("courses").delete().eq("user_id", userId);
  if (deleteError) throw deleteError;

  const now = Date.now();
  let questionIndex = 0;
  let counts = { courses: 0, materials: 0, concepts: 0, questions: 0, reviewItems: 0 };

  for (const course of COURSES) {
    const { data: courseRow, error: courseError } = await admin
      .from("courses")
      .insert({ user_id: userId, name: course.name, color: course.color })
      .select("id")
      .single();
    if (courseError) throw courseError;
    counts.courses += 1;

    for (const material of course.materials) {
      const rawText = material.concepts.map((c) => `${c.title}\n${c.summary}`).join("\n\n");
      const { data: materialRow, error: materialError } = await admin
        .from("materials")
        .insert({
          course_id: courseRow.id,
          user_id: userId,
          type: material.type,
          title: material.title,
          status: "ready",
          raw_text: rawText,
        })
        .select("id")
        .single();
      if (materialError) throw materialError;
      counts.materials += 1;

      for (const [position, concept] of material.concepts.entries()) {
        const { data: conceptRow, error: conceptError } = await admin
          .from("concepts")
          .insert({
            material_id: materialRow.id,
            course_id: courseRow.id,
            title: concept.title,
            summary: concept.summary,
            position,
          })
          .select("id")
          .single();
        if (conceptError) throw conceptError;
        counts.concepts += 1;

        for (const question of concept.questions) {
          const { data: questionRow, error: questionError } = await admin
            .from("questions")
            .insert({
              concept_id: conceptRow.id,
              course_id: courseRow.id,
              material_id: materialRow.id,
              question_text: question.question_text,
              answer_text: question.answer_text,
              type: question.type,
            })
            .select("id")
            .single();
          if (questionError) throw questionError;
          counts.questions += 1;

          const pattern = REVIEW_PATTERNS[questionIndex % REVIEW_PATTERNS.length];
          questionIndex += 1;
          const dueAt = new Date(now + pattern.dueOffsetMs);
          const lastReviewedAt = pattern.reviewed
            ? new Date(dueAt.getTime() - pattern.intervalDays * DAY_MS)
            : null;

          const { error: reviewItemError } = await admin.from("review_items").insert({
            user_id: userId,
            question_id: questionRow.id,
            course_id: courseRow.id,
            easiness_factor: pattern.ef,
            repetitions: pattern.repetitions,
            interval_days: pattern.intervalDays,
            due_at: dueAt.toISOString(),
            last_reviewed_at: lastReviewedAt ? lastReviewedAt.toISOString() : null,
          });
          if (reviewItemError) throw reviewItemError;
          counts.reviewItems += 1;
        }
      }
    }
  }

  console.log("Demo data seeded:", counts);
  console.log(`Sign in at /login with the "Try the live demo" button, or manually with ${DEMO_EMAIL}.`);
}

main().catch((error) => {
  console.error("Seeding demo data failed:", error);
  process.exitCode = 1;
});
