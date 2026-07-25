/**
 * Cross-course "Today" queue ranking, per docs/REQUIREMENTS.md section 7.
 *
 * 1. Filter to items due now or overdue.
 * 2. Sort by days-overdue (desc), then easiness factor (asc - weak spots first).
 * 3. Round-robin across courses so no single course can crowd out the rest.
 * 4. Cap the total to the user's daily review limit.
 *
 * Pure function - no I/O, fully unit-testable.
 */

export interface RankableReviewItem {
  id: string;
  courseId: string;
  dueAt: Date;
  easinessFactor: number;
}

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

function daysOverdue(dueAt: Date, now: Date): number {
  return Math.max(0, (now.getTime() - dueAt.getTime()) / MILLISECONDS_PER_DAY);
}

export function buildTodayQueue<T extends RankableReviewItem>(
  items: T[],
  options: { now?: Date; dailyCap?: number } = {}
): T[] {
  const now = options.now ?? new Date();
  const dailyCap = options.dailyCap ?? 40;

  const due = items.filter((item) => item.dueAt.getTime() <= now.getTime());

  const prioritized = [...due].sort((a, b) => {
    const overdueDiff = daysOverdue(b.dueAt, now) - daysOverdue(a.dueAt, now);
    if (Math.abs(overdueDiff) > 1e-9) return overdueDiff;
    return a.easinessFactor - b.easinessFactor;
  });

  const byCourse = new Map<string, T[]>();
  for (const item of prioritized) {
    const bucket = byCourse.get(item.courseId);
    if (bucket) {
      bucket.push(item);
    } else {
      byCourse.set(item.courseId, [item]);
    }
  }

  const courseQueues = [...byCourse.values()];
  const queue: T[] = [];

  let anyRemaining = true;
  while (anyRemaining && queue.length < dailyCap) {
    anyRemaining = false;
    for (const courseQueue of courseQueues) {
      if (courseQueue.length === 0) continue;
      anyRemaining = true;
      if (queue.length >= dailyCap) break;
      queue.push(courseQueue.shift() as T);
    }
  }

  return queue;
}

export function groupQueueByCourse<T extends RankableReviewItem>(queue: T[]): Map<string, T[]> {
  const grouped = new Map<string, T[]>();
  for (const item of queue) {
    const bucket = grouped.get(item.courseId);
    if (bucket) {
      bucket.push(item);
    } else {
      grouped.set(item.courseId, [item]);
    }
  }
  return grouped;
}
