import "server-only";

import { buildTodayQueue, type RankableReviewItem } from "@/lib/ranking";
import { createClient } from "@/lib/supabase/server";
import type { QuestionType } from "@/lib/types/database";

export interface TodayQueueItem extends RankableReviewItem {
  courseName: string;
  courseColor: string;
  questionText: string;
  answerText: string;
  questionType: QuestionType;
  repetitions: number;
}

interface DueRow {
  id: string;
  course_id: string;
  due_at: string;
  easiness_factor: number;
  repetitions: number;
  questions: { question_text: string; answer_text: string; type: QuestionType } | null;
  courses: { name: string; color: string } | null;
}

async function getDailyReviewCap(): Promise<number> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return 40;

  const { data } = await supabase
    .from("recallloop_profiles")
    .select("daily_review_cap")
    .eq("user_id", user.id)
    .maybeSingle();
  return data?.daily_review_cap ?? 40;
}

export async function getTodayQueue(): Promise<TodayQueueItem[]> {
  const supabase = await createClient();
  const dailyCap = await getDailyReviewCap();
  const now = new Date();

  const { data, error } = await supabase
    .from("review_items")
    .select(
      "id, course_id, due_at, easiness_factor, repetitions, questions(question_text, answer_text, type), courses(name, color, is_archived)"
    )
    .lte("due_at", now.toISOString());

  if (error) throw new Error(error.message);

  const rows = ((data ?? []) as unknown as (DueRow & { courses: { is_archived: boolean } | null })[]).filter(
    (row) => row.questions && row.courses && !row.courses.is_archived
  );

  const items: TodayQueueItem[] = rows.map((row) => ({
    id: row.id,
    courseId: row.course_id,
    dueAt: new Date(row.due_at),
    easinessFactor: row.easiness_factor,
    repetitions: row.repetitions,
    courseName: row.courses!.name,
    courseColor: row.courses!.color,
    questionText: row.questions!.question_text,
    answerText: row.questions!.answer_text,
    questionType: row.questions!.type,
  }));

  return buildTodayQueue(items, { now, dailyCap });
}

export interface CourseStats {
  totalQuestions: number;
  dueNow: number;
  strugglingCount: number;
  masteredCount: number;
}

export async function getCourseStats(courseId: string): Promise<CourseStats> {
  const supabase = await createClient();
  const now = new Date().toISOString();

  const [{ count: totalQuestions }, { count: dueNow }, { count: strugglingCount }, { count: masteredCount }] =
    await Promise.all([
      supabase.from("review_items").select("id", { count: "exact", head: true }).eq("course_id", courseId),
      supabase
        .from("review_items")
        .select("id", { count: "exact", head: true })
        .eq("course_id", courseId)
        .lte("due_at", now),
      supabase
        .from("review_items")
        .select("id", { count: "exact", head: true })
        .eq("course_id", courseId)
        .lt("easiness_factor", 2.0),
      supabase
        .from("review_items")
        .select("id", { count: "exact", head: true })
        .eq("course_id", courseId)
        .gte("repetitions", 3),
    ]);

  return {
    totalQuestions: totalQuestions ?? 0,
    dueNow: dueNow ?? 0,
    strugglingCount: strugglingCount ?? 0,
    masteredCount: masteredCount ?? 0,
  };
}
