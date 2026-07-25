import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { Course } from "@/lib/types/database";

export function CourseCard({ course }: { course: Course }) {
  return (
    <Link href={`/courses/${course.id}`}>
      <Card className="transition-colors hover:bg-muted/40">
        <CardContent className="flex items-center justify-between py-5">
          <div className="flex items-center gap-3">
            <span className="size-3 rounded-full" style={{ backgroundColor: course.color }} />
            <div>
              <p className="font-medium">{course.name}</p>
              {course.is_archived && <p className="text-xs text-muted-foreground">Archived</p>}
            </div>
          </div>
          <ChevronRight className="size-4 text-muted-foreground" />
        </CardContent>
      </Card>
    </Link>
  );
}
