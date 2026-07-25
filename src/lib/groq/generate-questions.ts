import { z } from "zod";
import { getGroqClient, getGroqModel } from "@/lib/groq/client";
import type { TextChunk } from "@/lib/chunking";

const GeneratedQuestionSchema = z.object({
  questionText: z.string().min(1),
  answerText: z.string().min(1),
  type: z.enum(["recall", "cloze"]),
});

const GeneratedQuestionSetSchema = z.object({
  questions: z.array(GeneratedQuestionSchema).min(1),
});

export type GeneratedQuestion = z.infer<typeof GeneratedQuestionSchema>;

const SYSTEM_PROMPT = `You are an expert learning scientist who writes spaced-repetition retrieval-practice questions from lecture material.

Rules:
- Every question must force genuine RECALL from memory, never recognition. Never write multiple-choice or true/false questions.
- Prefer short-answer "recall" questions that ask the learner to explain, define, or reconstruct a concept in their own words.
- Use "cloze" type sparingly, only for specific facts/terms/numbers worth memorizing verbatim (format the question text with the blank shown as "____").
- Each question must be answerable using ONLY the provided concept text, and must stand alone without needing to see the source material.
- Write a concise, correct reference answer for each question.
- Generate between 2 and 5 questions depending on how much distinct, testable content is in the text. Do not pad with trivial or redundant questions.
- Respond with strict JSON only, matching this shape: {"questions":[{"questionText": string, "answerText": string, "type": "recall" | "cloze"}]}`;

export async function generateQuestionsForChunk(chunk: TextChunk): Promise<GeneratedQuestion[]> {
  const client = getGroqClient();

  const completion = await client.chat.completions.create({
    model: getGroqModel(),
    temperature: 0.4,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Concept title: ${chunk.title}\n\nConcept text:\n${chunk.content}`,
      },
    ],
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) {
    throw new Error("Groq returned an empty response while generating questions.");
  }

  const parsed = GeneratedQuestionSetSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) {
    throw new Error(`Groq returned malformed question data: ${parsed.error.message}`);
  }

  return parsed.data.questions;
}
