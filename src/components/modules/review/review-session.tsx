"use client";

import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";
import { ReviewCard } from "@/components/modules/review/review-card";
import { useReviewSessionStore } from "@/stores/review-session-store";
import { submitReviewAnswerAction } from "@/lib/actions/reviews";
import type { ReviewQuality } from "@/lib/sm2";

interface ReviewSessionProps {
  onComplete: () => void;
}

export function ReviewSession({ onComplete }: ReviewSessionProps) {
  const router = useRouter();
  const { queue, currentIndex, isRevealed, isSubmitting, reveal, recordRating, setSubmitting } =
    useReviewSessionStore();

  const { mutate } = useMutation({
    mutationFn: ({ reviewItemId, quality }: { reviewItemId: string; quality: ReviewQuality }) =>
      submitReviewAnswerAction(reviewItemId, quality),
    onMutate: () => setSubmitting(true),
    onSuccess: (result, variables) => {
      if (result.error) {
        toast.error(result.error);
        setSubmitting(false);
        return;
      }
      recordRating(variables.quality);
      const isLastCard = currentIndex + 1 >= queue.length;
      if (isLastCard) {
        router.refresh();
        onComplete();
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
      setSubmitting(false);
    },
  });

  const currentCard = queue[currentIndex];
  if (!currentCard) return null;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <div className="flex items-center gap-3">
        <Progress value={((currentIndex + 1) / queue.length) * 100} className="h-1.5 flex-1" />
        <span className="whitespace-nowrap text-sm text-muted-foreground">
          {currentIndex + 1} / {queue.length}
        </span>
      </div>

      <ReviewCard
        key={currentCard.id}
        card={currentCard}
        isRevealed={isRevealed}
        isSubmitting={isSubmitting}
        onReveal={reveal}
        onRate={(quality) => mutate({ reviewItemId: currentCard.id, quality })}
      />
    </div>
  );
}
