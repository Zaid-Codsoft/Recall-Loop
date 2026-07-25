"use client";

import { CheckCircle2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ReviewSessionCard } from "@/stores/review-session-store";

interface CourseBreakdown {
  courseName: string;
  courseColor: string;
  count: number;
}

interface TodayQueueSummaryProps {
  totalCount: number;
  breakdown: CourseBreakdown[];
  onStart: () => void;
  cards: ReviewSessionCard[];
}

export function TodayQueueSummary({ totalCount, breakdown, onStart }: TodayQueueSummaryProps) {
  if (totalCount === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
          <CheckCircle2 className="size-10 text-emerald-500" />
          <h2 className="text-lg font-semibold">You&apos;re all caught up</h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            Nothing is due for review right now. Upload more material to a course, or come back later.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-6 py-8">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Sparkles className="size-6" />
          </div>
          <h2 className="text-2xl font-semibold">{totalCount} reviews due today</h2>
          <p className="text-sm text-muted-foreground">Ranked across all of your courses, weakest spots first.</p>
        </div>

        <ul className="flex flex-col divide-y rounded-lg border">
          {breakdown.map((course) => (
            <li key={course.courseName} className="flex items-center justify-between px-4 py-2.5 text-sm">
              <span className="flex items-center gap-2">
                <span className="size-2 rounded-full" style={{ backgroundColor: course.courseColor }} />
                {course.courseName}
              </span>
              <span className="font-medium text-muted-foreground">{course.count}</span>
            </li>
          ))}
        </ul>

        <Button size="lg" onClick={onStart}>
          Start reviewing
        </Button>
      </CardContent>
    </Card>
  );
}
