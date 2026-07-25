"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { applySm2, type ReviewQuality } from "@/lib/sm2";
import { createClient } from "@/lib/supabase/server";

export interface SubmitReviewResult {
  error: string | null;
}

export async function submitReviewAnswerAction(
  reviewItemId: string,
  quality: ReviewQuality
): Promise<SubmitReviewResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  const { data: reviewItem, error: fetchError } = await supabase
    .from("review_items")
    .select("*")
    .eq("id", reviewItemId)
    .eq("user_id", user.id)
    .single();

  if (fetchError || !reviewItem) {
    return { error: "Review item not found." };
  }

  const result = applySm2(
    {
      easinessFactor: reviewItem.easiness_factor,
      repetitions: reviewItem.repetitions,
      intervalDays: reviewItem.interval_days,
    },
    quality
  );

  const now = new Date();

  const { error: updateError } = await supabase
    .from("review_items")
    .update({
      easiness_factor: result.easinessFactor,
      repetitions: result.repetitions,
      interval_days: result.intervalDays,
      due_at: result.dueAt.toISOString(),
      last_reviewed_at: now.toISOString(),
    })
    .eq("id", reviewItemId);

  if (updateError) {
    return { error: updateError.message };
  }

  const { error: logError } = await supabase.from("review_logs").insert({
    review_item_id: reviewItemId,
    quality,
    reviewed_at: now.toISOString(),
  });

  if (logError) {
    return { error: logError.message };
  }

  revalidatePath("/today");
  return { error: null };
}
