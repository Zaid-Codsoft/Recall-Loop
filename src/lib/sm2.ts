/**
 * SM-2 spaced-repetition engine, implemented from scratch (no external
 * dependency) per docs/REQUIREMENTS.md section 6.
 *
 * Quality mapping from the 4-button review UI:
 *   Again -> 0   Hard -> 3   Good -> 4   Easy -> 5
 */

export type ReviewQuality = 0 | 3 | 4 | 5;

export const REVIEW_RATINGS: { label: string; quality: ReviewQuality }[] = [
  { label: "Again", quality: 0 },
  { label: "Hard", quality: 3 },
  { label: "Good", quality: 4 },
  { label: "Easy", quality: 5 },
];

export interface Sm2State {
  easinessFactor: number;
  repetitions: number;
  intervalDays: number;
}

export interface Sm2Result extends Sm2State {
  dueAt: Date;
}

const MIN_EASINESS_FACTOR = 1.3;
const DEFAULT_EASINESS_FACTOR = 2.5;

export const DEFAULT_SM2_STATE: Sm2State = {
  easinessFactor: DEFAULT_EASINESS_FACTOR,
  repetitions: 0,
  intervalDays: 0,
};

/**
 * Applies a single SM-2 update given the previous state and a quality rating.
 * Pure function - no I/O, fully unit-testable.
 */
export function applySm2(previous: Sm2State, quality: ReviewQuality, now: Date = new Date()): Sm2Result {
  const nextEasinessFactor = Math.max(
    MIN_EASINESS_FACTOR,
    previous.easinessFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  );

  let repetitions: number;
  let intervalDays: number;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    repetitions = previous.repetitions + 1;
    if (repetitions === 1) {
      intervalDays = 1;
    } else if (repetitions === 2) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(previous.intervalDays * nextEasinessFactor);
    }
  }

  const dueAt = new Date(now);
  dueAt.setDate(dueAt.getDate() + intervalDays);

  return {
    easinessFactor: nextEasinessFactor,
    repetitions,
    intervalDays,
    dueAt,
  };
}
