/**
 * Hand-written types mirroring the Supabase schema in
 * `supabase/migrations/0001_init.sql`. If you regenerate types with the
 * Supabase CLI (`supabase gen types typescript`), you can replace this file
 * with the generated output.
 *
 * NOTE: the `profiles` table is named `recallloop_profiles` in the database
 * (see the migration for why) even though the TS type is still called
 * `Profile` for readability.
 */

export type MaterialType = "pdf" | "text" | "audio";
export type MaterialStatus = "pending" | "processing" | "ready" | "failed";
export type QuestionType = "recall" | "cloze";
export type ReviewQuality = 0 | 3 | 4 | 5;

// NOTE: these are `type` aliases (object type literals), not `interface`
// declarations. Interfaces do not structurally satisfy the
// `Record<string, unknown>` constraint that @supabase/supabase-js's generic
// client uses internally, which silently collapses every table's Row/Insert/
// Update types to `never`. Keep these as type aliases.

export type Profile = {
  id: string;
  user_id: string;
  display_name: string | null;
  daily_review_cap: number;
  created_at: string;
};

export type Course = {
  id: string;
  user_id: string;
  name: string;
  color: string;
  is_archived: boolean;
  created_at: string;
};

export type Material = {
  id: string;
  course_id: string;
  user_id: string;
  type: MaterialType;
  title: string;
  storage_path: string | null;
  raw_text: string | null;
  status: MaterialStatus;
  error_reason: string | null;
  created_at: string;
};

export type Concept = {
  id: string;
  material_id: string;
  course_id: string;
  title: string;
  summary: string | null;
  position: number;
  created_at: string;
};

export type Question = {
  id: string;
  concept_id: string;
  course_id: string;
  material_id: string;
  question_text: string;
  answer_text: string;
  type: QuestionType;
  created_at: string;
};

export type ReviewItem = {
  id: string;
  user_id: string;
  question_id: string;
  course_id: string;
  easiness_factor: number;
  repetitions: number;
  interval_days: number;
  due_at: string;
  last_reviewed_at: string | null;
  created_at: string;
};

export type ReviewLog = {
  id: string;
  review_item_id: string;
  quality: ReviewQuality;
  reviewed_at: string;
};

export interface Database {
  public: {
    Tables: {
      recallloop_profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { user_id: string };
        Update: Partial<Profile>;
        Relationships: [];
      };
      courses: {
        Row: Course;
        Insert: Partial<Course> & { user_id: string; name: string };
        Update: Partial<Course>;
        Relationships: [];
      };
      materials: {
        Row: Material;
        Insert: Partial<Material> & {
          course_id: string;
          user_id: string;
          type: MaterialType;
          title: string;
        };
        Update: Partial<Material>;
        Relationships: [
          {
            foreignKeyName: "materials_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      concepts: {
        Row: Concept;
        Insert: Partial<Concept> & { material_id: string; course_id: string; title: string };
        Update: Partial<Concept>;
        Relationships: [
          {
            foreignKeyName: "concepts_material_id_fkey";
            columns: ["material_id"];
            isOneToOne: false;
            referencedRelation: "materials";
            referencedColumns: ["id"];
          },
        ];
      };
      questions: {
        Row: Question;
        Insert: Partial<Question> & {
          concept_id: string;
          course_id: string;
          material_id: string;
          question_text: string;
          answer_text: string;
          type: QuestionType;
        };
        Update: Partial<Question>;
        Relationships: [
          {
            foreignKeyName: "questions_concept_id_fkey";
            columns: ["concept_id"];
            isOneToOne: false;
            referencedRelation: "concepts";
            referencedColumns: ["id"];
          },
        ];
      };
      review_items: {
        Row: ReviewItem;
        Insert: Partial<ReviewItem> & { user_id: string; question_id: string; course_id: string };
        Update: Partial<ReviewItem>;
        Relationships: [
          {
            foreignKeyName: "review_items_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: true;
            referencedRelation: "questions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "review_items_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      review_logs: {
        Row: ReviewLog;
        Insert: Partial<ReviewLog> & { review_item_id: string; quality: ReviewQuality };
        Update: Partial<ReviewLog>;
        Relationships: [
          {
            foreignKeyName: "review_logs_review_item_id_fkey";
            columns: ["review_item_id"];
            isOneToOne: false;
            referencedRelation: "review_items";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}
