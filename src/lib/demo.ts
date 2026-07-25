/**
 * Shared constants for the public demo account. Used by the "Try the demo"
 * server action and by `scripts/seed-demo.mjs` (which reads the same env
 * vars directly since it runs outside the Next.js module graph).
 */
export const DEMO_ACCOUNT_EMAIL = process.env.DEMO_ACCOUNT_EMAIL ?? "demo@recallloop.app";
export const DEMO_ACCOUNT_PASSWORD = process.env.DEMO_ACCOUNT_PASSWORD ?? "RecallLoopDemo!23";
