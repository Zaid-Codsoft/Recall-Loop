"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { REVIEW_RATINGS, type ReviewQuality } from "@/lib/sm2";
import { cn } from "@/lib/utils";

const RATING_STYLES: Record<ReviewQuality, string> = {
  0: "border-red-200 text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950",
  3: "border-amber-200 text-amber-700 hover:bg-amber-50 dark:border-amber-900 dark:text-amber-400 dark:hover:bg-amber-950",
  4: "border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-900 dark:text-emerald-400 dark:hover:bg-emerald-950",
  5: "border-sky-200 text-sky-700 hover:bg-sky-50 dark:border-sky-900 dark:text-sky-400 dark:hover:bg-sky-950",
};

interface ConfidenceButtonsProps {
  onRate: (quality: ReviewQuality) => void;
  disabled?: boolean;
}

export function ConfidenceButtons({ onRate, disabled }: ConfidenceButtonsProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const index = Number(event.key) - 1;
      if (index >= 0 && index < REVIEW_RATINGS.length) {
        onRate(REVIEW_RATINGS[index].quality);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onRate]);

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Rate your recall confidence">
      {REVIEW_RATINGS.map(({ label, quality }, index) => (
        <Button
          key={label}
          type="button"
          variant="outline"
          disabled={disabled}
          onClick={() => onRate(quality)}
          className={cn("h-auto flex-col gap-1 py-3", RATING_STYLES[quality])}
        >
          <span className="font-medium">{label}</span>
          <span className="text-xs opacity-60">{index + 1}</span>
        </Button>
      ))}
    </div>
  );
}
