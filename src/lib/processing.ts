import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { chunkText } from "@/lib/chunking";
import { extractTextFromPdf } from "@/lib/extraction";
import { generateQuestionsForChunk } from "@/lib/groq/generate-questions";
import { DEFAULT_SM2_STATE } from "@/lib/sm2";
import type { Database, Material } from "@/lib/types/database";
import { getTranscriptionProvider } from "@/lib/transcription";

const STORAGE_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "materials";
const MAX_STORED_TEXT_LENGTH = 20_000;

type TypedSupabaseClient = SupabaseClient<Database>;

async function extractText(supabase: TypedSupabaseClient, material: Material): Promise<string> {
  if (material.type === "text") {
    return material.raw_text ?? "";
  }

  if (!material.storage_path) {
    throw new Error("Material is missing its uploaded file.");
  }

  const { data, error } = await supabase.storage.from(STORAGE_BUCKET).download(material.storage_path);
  if (error || !data) {
    throw new Error(`Could not download uploaded file: ${error?.message ?? "unknown error"}`);
  }

  if (material.type === "pdf") {
    const buffer = Buffer.from(await data.arrayBuffer());
    const { text, isEmpty } = await extractTextFromPdf(buffer);
    if (isEmpty) {
      throw new Error("No extractable text found in this PDF (it may be a scanned image without a text layer).");
    }
    return text;
  }

  // audio
  const provider = getTranscriptionProvider();
  const fileName = material.storage_path.split("/").pop() ?? material.title;
  const { transcript } = await provider.transcribe({ storagePath: material.storage_path, fileName });
  return transcript;
}

/**
 * Runs the full ingestion pipeline for a single material: extraction ->
 * concept chunking -> Groq question generation -> review item creation.
 * Mutates the material's `status` throughout so the UI can reflect progress.
 */
export async function processMaterial(supabase: TypedSupabaseClient, materialId: string): Promise<void> {
  const { data: material, error: fetchError } = await supabase
    .from("materials")
    .select("*")
    .eq("id", materialId)
    .single();

  if (fetchError || !material) {
    throw new Error(`Material ${materialId} not found.`);
  }

  await supabase.from("materials").update({ status: "processing" }).eq("id", materialId);

  try {
    const text = await extractText(supabase, material);
    const chunks = chunkText(text);

    if (chunks.length === 0) {
      throw new Error("Could not find any meaningful content to turn into questions.");
    }

    for (const chunk of chunks) {
      const { data: concept, error: conceptError } = await supabase
        .from("concepts")
        .insert({
          material_id: material.id,
          course_id: material.course_id,
          title: chunk.title,
          summary: chunk.content.slice(0, 240),
          position: chunk.position,
        })
        .select("id")
        .single();

      if (conceptError || !concept) {
        throw new Error(`Failed to save concept "${chunk.title}": ${conceptError?.message}`);
      }

      const generatedQuestions = await generateQuestionsForChunk(chunk);

      const { data: insertedQuestions, error: questionsError } = await supabase
        .from("questions")
        .insert(
          generatedQuestions.map((q) => ({
            concept_id: concept.id,
            course_id: material.course_id,
            material_id: material.id,
            question_text: q.questionText,
            answer_text: q.answerText,
            type: q.type,
          }))
        )
        .select("id");

      if (questionsError || !insertedQuestions) {
        throw new Error(`Failed to save questions for "${chunk.title}": ${questionsError?.message}`);
      }

      const { error: reviewItemsError } = await supabase.from("review_items").insert(
        insertedQuestions.map((question) => ({
          user_id: material.user_id,
          question_id: question.id,
          course_id: material.course_id,
          easiness_factor: DEFAULT_SM2_STATE.easinessFactor,
          repetitions: DEFAULT_SM2_STATE.repetitions,
          interval_days: DEFAULT_SM2_STATE.intervalDays,
          due_at: new Date().toISOString(),
        }))
      );

      if (reviewItemsError) {
        throw new Error(`Failed to schedule review items for "${chunk.title}": ${reviewItemsError.message}`);
      }
    }

    await supabase
      .from("materials")
      .update({
        status: "ready",
        raw_text: text.slice(0, MAX_STORED_TEXT_LENGTH),
        error_reason: null,
      })
      .eq("id", materialId);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown processing error.";
    await supabase.from("materials").update({ status: "failed", error_reason: message }).eq("id", materialId);
  }
}
