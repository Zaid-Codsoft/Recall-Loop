"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { processMaterial } from "@/lib/processing";
import { createClient } from "@/lib/supabase/server";
import { ALLOWED_MIME_TYPES, MAX_UPLOAD_BYTES, materialFileSchema, materialTextSchema } from "@/lib/validations";

const STORAGE_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "materials";

export interface MaterialActionState {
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

export async function uploadTextMaterialAction(
  _prevState: MaterialActionState,
  formData: FormData
): Promise<MaterialActionState> {
  const parsed = materialTextSchema.safeParse({
    courseId: formData.get("courseId"),
    title: formData.get("title"),
    textContent: formData.get("textContent"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid material details." };
  }

  const { supabase, user } = await requireUser();

  const { data: material, error } = await supabase
    .from("materials")
    .insert({
      course_id: parsed.data.courseId,
      user_id: user.id,
      type: "text",
      title: parsed.data.title,
      raw_text: parsed.data.textContent,
      status: "pending",
    })
    .select("id")
    .single();

  if (error || !material) {
    return { error: error?.message ?? "Could not save this material." };
  }

  await processMaterial(supabase, material.id);
  revalidatePath(`/courses/${parsed.data.courseId}`);
  revalidatePath("/today");
  return { error: null };
}

export async function uploadFileMaterialAction(
  _prevState: MaterialActionState,
  formData: FormData
): Promise<MaterialActionState> {
  const type = formData.get("type");
  const file = formData.get("file");

  const parsed = materialFileSchema.safeParse({
    courseId: formData.get("courseId"),
    title: formData.get("title"),
    type,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid material details." };
  }

  if (!(file instanceof File) || file.size === 0) {
    return { error: "Please choose a file to upload." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { error: "File is too large (max 25 MB)." };
  }
  const allowedTypes = ALLOWED_MIME_TYPES[parsed.data.type];
  if (allowedTypes.length > 0 && file.type && !allowedTypes.includes(file.type)) {
    return { error: `Unsupported file type for ${parsed.data.type} upload: ${file.type}` };
  }

  const { supabase, user } = await requireUser();
  const storagePath = `${user.id}/${randomUUID()}-${file.name}`;

  const { error: uploadError } = await supabase.storage.from(STORAGE_BUCKET).upload(storagePath, file, {
    contentType: file.type || undefined,
    upsert: false,
  });

  if (uploadError) {
    return { error: `Upload failed: ${uploadError.message}` };
  }

  const { data: material, error } = await supabase
    .from("materials")
    .insert({
      course_id: parsed.data.courseId,
      user_id: user.id,
      type: parsed.data.type,
      title: parsed.data.title,
      storage_path: storagePath,
      status: "pending",
    })
    .select("id")
    .single();

  if (error || !material) {
    return { error: error?.message ?? "Could not save this material." };
  }

  await processMaterial(supabase, material.id);
  revalidatePath(`/courses/${parsed.data.courseId}`);
  revalidatePath("/today");
  return { error: null };
}

export async function retryMaterialProcessingAction(materialId: string, courseId: string): Promise<void> {
  const { supabase } = await requireUser();
  await processMaterial(supabase, materialId);
  revalidatePath(`/courses/${courseId}`);
  revalidatePath("/today");
}

export async function deleteMaterialAction(materialId: string, courseId: string): Promise<void> {
  const { supabase } = await requireUser();
  await supabase.from("materials").delete().eq("id", materialId);
  revalidatePath(`/courses/${courseId}`);
  revalidatePath("/today");
}
