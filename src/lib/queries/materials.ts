import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Material } from "@/lib/types/database";

export async function getMaterialsForCourse(courseId: string): Promise<Material[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("materials")
    .select("*")
    .eq("course_id", courseId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export interface ConceptWithQuestionCount {
  id: string;
  title: string;
  summary: string | null;
  position: number;
  questionCount: number;
}

export async function getConceptsForMaterial(materialId: string): Promise<ConceptWithQuestionCount[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("concepts")
    .select("id, title, summary, position, questions(count)")
    .eq("material_id", materialId)
    .order("position", { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    summary: row.summary,
    position: row.position,
    questionCount: Array.isArray(row.questions) ? (row.questions[0]?.count ?? 0) : 0,
  }));
}
