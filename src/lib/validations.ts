import { z } from "zod";

export const courseSchema = z.object({
  name: z.string().trim().min(1, "Course name is required").max(60, "Keep it under 60 characters"),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Must be a hex color like #6366f1"),
});

export type CourseInput = z.infer<typeof courseSchema>;

export const materialTextSchema = z.object({
  courseId: z.string().uuid(),
  title: z.string().trim().min(1, "Title is required").max(120),
  textContent: z.string().trim().min(20, "Add at least a few sentences of content"),
});

export const materialFileSchema = z.object({
  courseId: z.string().uuid(),
  title: z.string().trim().min(1, "Title is required").max(120),
  type: z.enum(["pdf", "audio"]),
});

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB

export const ALLOWED_MIME_TYPES: Record<"pdf" | "audio", string[]> = {
  pdf: ["application/pdf"],
  audio: ["audio/mpeg", "audio/mp4", "audio/wav", "audio/x-wav", "audio/webm", "audio/ogg", "audio/m4a"],
};
