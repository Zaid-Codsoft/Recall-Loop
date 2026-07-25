"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { ConfidenceButtons } from "@/components/modules/review/confidence-buttons";
import type { ReviewSessionCard } from "@/stores/review-session-store";
import type { ReviewQuality } from "@/lib/sm2";

interface ReviewCardProps {
  card: ReviewSessionCard;
  isRevealed: boolean;
  isSubmitting: boolean;
  onReveal: () => void;
  onRate: (quality: ReviewQuality) => void;
}

export function ReviewCard({ card, isRevealed, isSubmitting, onReveal, onRate }: ReviewCardProps) {
  return (
    <Card className="w-full">
      <CardHeader>
        <span
          className="inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
          style={{ backgroundColor: `${card.courseColor}1a`, color: card.courseColor }}
        >
          {card.courseName}
        </span>
      </CardHeader>
      <CardContent className="flex min-h-40 flex-col justify-center gap-4">
        <p className="text-lg font-medium leading-relaxed">{card.questionText}</p>
        {isRevealed && (
          <div className="rounded-lg border bg-muted/40 p-4">
            <p className="text-sm font-medium text-muted-foreground">Reference answer</p>
            <p className="mt-1 leading-relaxed">{card.answerText}</p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-col gap-3">
        {isRevealed ? (
          <ConfidenceButtons onRate={onRate} disabled={isSubmitting} />
        ) : (
          <Button className="w-full" onClick={onReveal} size="lg">
            Reveal answer
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
