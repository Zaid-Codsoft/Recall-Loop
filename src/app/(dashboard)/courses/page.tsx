import { BookOpen } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { CourseCard } from "@/components/modules/courses/course-card";
import { CreateCourseDialog } from "@/components/modules/courses/create-course-dialog";
import { getCourses } from "@/lib/queries/courses";

export default async function CoursesPage() {
  const courses = await getCourses();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Courses</h1>
          <p className="text-sm text-muted-foreground">Upload material to a course to start generating reviews.</p>
        </div>
        <CreateCourseDialog />
      </div>

      {courses.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <BookOpen className="size-10 text-muted-foreground" />
            <h2 className="text-lg font-semibold">No courses yet</h2>
            <p className="max-w-sm text-sm text-muted-foreground">
              Create your first course, then upload a PDF, notes, or a lecture recording to it.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
