"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { courseSchema } from "@/lib/validations";

export interface CourseActionState {
  error: string | null;
}

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }
  return { supabase, user };
}

export async function createCourseAction(
  _prevState: CourseActionState,
  formData: FormData
): Promise<CourseActionState> {
  const parsed = courseSchema.safeParse({
    name: formData.get("name"),
    color: formData.get("color"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid course details." };
  }

  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("courses").insert({
    user_id: user.id,
    name: parsed.data.name,
    color: parsed.data.color,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/courses");
  return { error: null };
}

export async function archiveCourseAction(courseId: string, isArchived: boolean): Promise<void> {
  const { supabase } = await requireUser();
  await supabase.from("courses").update({ is_archived: isArchived }).eq("id", courseId);
  revalidatePath("/courses");
  revalidatePath("/today");
}

export async function deleteCourseAction(courseId: string): Promise<void> {
  const { supabase } = await requireUser();
  await supabase.from("courses").delete().eq("id", courseId);
  revalidatePath("/courses");
  revalidatePath("/today");
}
