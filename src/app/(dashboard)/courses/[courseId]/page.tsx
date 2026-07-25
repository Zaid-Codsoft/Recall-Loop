import { notFound } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import { CourseActionsMenu } from "@/components/modules/courses/course-actions-menu";
import { CourseStats } from "@/components/modules/courses/course-stats";
import { MaterialList } from "@/components/modules/courses/material-list";
import { MaterialUploadForm } from "@/components/modules/courses/material-upload-form";
import { getCourseById } from "@/lib/queries/courses";
import { getMaterialsForCourse } from "@/lib/queries/materials";
import { getCourseStats } from "@/lib/queries/reviews";

interface CourseDetailPageProps {
  params: Promise<{ courseId: string }>;
}

export default async function CourseDetailPage({ params }: CourseDetailPageProps) {
  const { courseId } = await params;
  const course = await getCourseById(courseId);

  if (!course) {
    notFound();
  }

  const [materials, stats] = await Promise.all([getMaterialsForCourse(courseId), getCourseStats(courseId)]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="size-3 rounded-full" style={{ backgroundColor: course.color }} />
          <h1 className="text-2xl font-semibold tracking-tight">{course.name}</h1>
        </div>
        <CourseActionsMenu course={course} />
      </div>

      <CourseStats stats={stats} />

      <Separator />

      <div className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Add material</h2>
        <MaterialUploadForm courseId={courseId} />
      </div>

      <Separator />

      <div className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Material</h2>
        <MaterialList materials={materials} courseId={courseId} />
      </div>
    </div>
  );
}
