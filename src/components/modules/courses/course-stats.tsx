import { Card, CardContent } from "@/components/ui/card";
import type { CourseStats as CourseStatsType } from "@/lib/queries/reviews";

const STAT_ITEMS: { key: keyof CourseStatsType; label: string }[] = [
  { key: "totalQuestions", label: "Total questions" },
  { key: "dueNow", label: "Due now" },
  { key: "strugglingCount", label: "Weak spots" },
  { key: "masteredCount", label: "Mastered" },
];

export function CourseStats({ stats }: { stats: CourseStatsType }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {STAT_ITEMS.map(({ key, label }) => (
        <Card key={key}>
          <CardContent className="py-4 text-center">
            <p className="text-2xl font-semibold">{stats[key]}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
