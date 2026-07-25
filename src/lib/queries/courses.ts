import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Course } from "@/lib/types/database";

export async function getCourses(): Promise<Course[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("courses").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getActiveCourses(): Promise<Course[]> {
  const courses = await getCourses();
  return courses.filter((course) => !course.is_archived);
}

export async function getCourseById(courseId: string): Promise<Course | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("courses").select("*").eq("id", courseId).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}
