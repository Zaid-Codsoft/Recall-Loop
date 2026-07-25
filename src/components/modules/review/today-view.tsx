"use client";

import { useMemo, useState } from "react";
import { ReviewSession } from "@/components/modules/review/review-session";
import { SessionComplete } from "@/components/modules/review/session-complete";
import { TodayQueueSummary } from "@/components/modules/review/today-queue-summary";
import { useReviewSessionStore, type ReviewSessionCard } from "@/stores/review-session-store";

export interface TodayViewItem extends ReviewSessionCard {
  courseId: string;
}

type Phase = "summary" | "session" | "complete";

export function TodayView({ items }: { items: TodayViewItem[] }) {
  const [phase, setPhase] = useState<Phase>("summary");
  const startSession = useReviewSessionStore((state) => state.startSession);
  const resetSession = useReviewSessionStore((state) => state.resetSession);

  const breakdown = useMemo(() => {
    const byCourse = new Map<string, { courseName: string; courseColor: string; count: number }>();
    for (const item of items) {
      const existing = byCourse.get(item.courseId);
      if (existing) {
        existing.count += 1;
      } else {
        byCourse.set(item.courseId, { courseName: item.courseName, courseColor: item.courseColor, count: 1 });
      }
    }
    return [...byCourse.values()].sort((a, b) => b.count - a.count);
  }, [items]);

  if (phase === "session") {
    return <ReviewSession onComplete={() => setPhase("complete")} />;
  }

  if (phase === "complete") {
    return (
      <SessionComplete
        onDone={() => {
          resetSession();
          setPhase("summary");
        }}
      />
    );
  }

  return (
    <TodayQueueSummary
      totalCount={items.length}
      breakdown={breakdown}
      cards={items}
      onStart={() => {
        startSession(items);
        setPhase("session");
      }}
    />
  );
}
