import { create } from "zustand";
import type { ReviewQuality } from "@/lib/sm2";

export interface ReviewSessionCard {
  id: string;
  courseName: string;
  courseColor: string;
  questionText: string;
  answerText: string;
}

interface RatingCounts {
  again: number;
  hard: number;
  good: number;
  easy: number;
}

interface ReviewSessionState {
  queue: ReviewSessionCard[];
  currentIndex: number;
  isRevealed: boolean;
  ratingCounts: RatingCounts;
  isSubmitting: boolean;
  startSession: (queue: ReviewSessionCard[]) => void;
  reveal: () => void;
  recordRating: (quality: ReviewQuality) => void;
  setSubmitting: (submitting: boolean) => void;
  resetSession: () => void;
}

const QUALITY_TO_KEY: Record<ReviewQuality, keyof RatingCounts> = {
  0: "again",
  3: "hard",
  4: "good",
  5: "easy",
};

export const useReviewSessionStore = create<ReviewSessionState>((set) => ({
  queue: [],
  currentIndex: 0,
  isRevealed: false,
  isSubmitting: false,
  ratingCounts: { again: 0, hard: 0, good: 0, easy: 0 },

  startSession: (queue) =>
    set({
      queue,
      currentIndex: 0,
      isRevealed: false,
      isSubmitting: false,
      ratingCounts: { again: 0, hard: 0, good: 0, easy: 0 },
    }),

  reveal: () => set({ isRevealed: true }),

  recordRating: (quality) =>
    set((state) => ({
      currentIndex: state.currentIndex + 1,
      isRevealed: false,
      isSubmitting: false,
      ratingCounts: {
        ...state.ratingCounts,
        [QUALITY_TO_KEY[quality]]: state.ratingCounts[QUALITY_TO_KEY[quality]] + 1,
      },
    })),

  setSubmitting: (isSubmitting) => set({ isSubmitting }),

  resetSession: () =>
    set({ queue: [], currentIndex: 0, isRevealed: false, isSubmitting: false, ratingCounts: { again: 0, hard: 0, good: 0, easy: 0 } }),
}));
