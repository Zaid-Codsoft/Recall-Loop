"use client";

import { useRouter } from "next/navigation";
import { Archive, ArchiveRestore, MoreVertical, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { archiveCourseAction, deleteCourseAction } from "@/lib/actions/courses";
import type { Course } from "@/lib/types/database";

export function CourseActionsMenu({ course }: { course: Course }) {
  const router = useRouter();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Course actions">
          <MoreVertical className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => archiveCourseAction(course.id, !course.is_archived)}>
          {course.is_archived ? (
            <>
              <ArchiveRestore className="size-4" /> Unarchive
            </>
          ) : (
            <>
              <Archive className="size-4" /> Archive
            </>
          )}
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          onSelect={async () => {
            await deleteCourseAction(course.id);
            router.push("/courses");
          }}
        >
          <Trash2 className="size-4" /> Delete course
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
