"use client";

import { PartyPopper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useReviewSessionStore } from "@/stores/review-session-store";

export function SessionComplete({ onDone }: { onDone: () => void }) {
  const ratingCounts = useReviewSessionStore((state) => state.ratingCounts);

  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardContent className="flex flex-col items-center gap-6 py-12 text-center">
        <PartyPopper className="size-10 text-primary" />
        <div>
          <h2 className="text-xl font-semibold">Session complete</h2>
          <p className="mt-1 text-sm text-muted-foreground">Here&apos;s how it went.</p>
        </div>
        <div className="grid w-full grid-cols-4 gap-2 text-sm">
          <div className="rounded-lg border py-3">
            <p className="font-semibold text-red-600 dark:text-red-400">{ratingCounts.again}</p>
            <p className="text-xs text-muted-foreground">Again</p>
          </div>
          <div className="rounded-lg border py-3">
            <p className="font-semibold text-amber-600 dark:text-amber-400">{ratingCounts.hard}</p>
            <p className="text-xs text-muted-foreground">Hard</p>
          </div>
          <div className="rounded-lg border py-3">
            <p className="font-semibold text-emerald-600 dark:text-emerald-400">{ratingCounts.good}</p>
            <p className="text-xs text-muted-foreground">Good</p>
          </div>
          <div className="rounded-lg border py-3">
            <p className="font-semibold text-sky-600 dark:text-sky-400">{ratingCounts.easy}</p>
            <p className="text-xs text-muted-foreground">Easy</p>
          </div>
        </div>
        <Button onClick={onDone}>Back to Today</Button>
      </CardContent>
    </Card>
  );
}
