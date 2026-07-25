-- RecallLoop initial schema
-- Run via: supabase db push  (or paste into the Supabase SQL editor)
--
-- NOTE: the profile table is named `recallloop_profiles` (not `profiles`)
-- because this Supabase project is shared with another app that already
-- owns a `public.profiles` table with an incompatible schema. Every other
-- table below (courses, materials, concepts, questions, review_items,
-- review_logs) is namespaced clearly enough that it doesn't need a prefix.

create extension if not exists "pgcrypto";

-- ============================================================================
-- Tables
-- ============================================================================

create table if not exists public.recallloop_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text,
  daily_review_cap integer not null default 40,
  created_at timestamptz not null default now(),
  unique (user_id)
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  color text not null default '#6366f1',
  is_archived boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null check (type in ('pdf', 'text', 'audio')),
  title text not null,
  storage_path text,
  raw_text text,
  status text not null default 'pending' check (status in ('pending', 'processing', 'ready', 'failed')),
  error_reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.concepts (
  id uuid primary key default gen_random_uuid(),
  material_id uuid not null references public.materials (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  title text not null,
  summary text,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  concept_id uuid not null references public.concepts (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  material_id uuid not null references public.materials (id) on delete cascade,
  question_text text not null,
  answer_text text not null,
  type text not null default 'recall' check (type in ('recall', 'cloze')),
  created_at timestamptz not null default now()
);

create table if not exists public.review_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  easiness_factor real not null default 2.5,
  repetitions integer not null default 0,
  interval_days integer not null default 0,
  due_at timestamptz not null default now(),
  last_reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (question_id)
);

create table if not exists public.review_logs (
  id uuid primary key default gen_random_uuid(),
  review_item_id uuid not null references public.review_items (id) on delete cascade,
  quality smallint not null check (quality in (0, 3, 4, 5)),
  reviewed_at timestamptz not null default now()
);

-- ============================================================================
-- Indexes
-- ============================================================================

create index if not exists idx_courses_user on public.courses (user_id);
create index if not exists idx_materials_course on public.materials (course_id);
create index if not exists idx_materials_user on public.materials (user_id);
create index if not exists idx_concepts_material on public.concepts (material_id);
create index if not exists idx_questions_concept on public.questions (concept_id);
create index if not exists idx_review_items_user_due on public.review_items (user_id, due_at);
create index if not exists idx_review_items_course on public.review_items (course_id);
create index if not exists idx_review_logs_item on public.review_logs (review_item_id);

-- ============================================================================
-- Row Level Security
-- ============================================================================

alter table public.recallloop_profiles enable row level security;
alter table public.courses enable row level security;
alter table public.materials enable row level security;
alter table public.concepts enable row level security;
alter table public.questions enable row level security;
alter table public.review_items enable row level security;
alter table public.review_logs enable row level security;

create policy "Profiles are self-managed" on public.recallloop_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Courses are owned by the user" on public.courses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Materials are owned by the user" on public.materials
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Concepts follow their material's course owner" on public.concepts
  for all using (
    exists (select 1 from public.courses c where c.id = concepts.course_id and c.user_id = auth.uid())
  )
  with check (
    exists (select 1 from public.courses c where c.id = concepts.course_id and c.user_id = auth.uid())
  );

create policy "Questions follow their course owner" on public.questions
  for all using (
    exists (select 1 from public.courses c where c.id = questions.course_id and c.user_id = auth.uid())
  )
  with check (
    exists (select 1 from public.courses c where c.id = questions.course_id and c.user_id = auth.uid())
  );

create policy "Review items are owned by the user" on public.review_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Review logs follow their review item owner" on public.review_logs
  for all using (
    exists (
      select 1 from public.review_items ri
      where ri.id = review_logs.review_item_id and ri.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.review_items ri
      where ri.id = review_logs.review_item_id and ri.user_id = auth.uid()
    )
  );

-- ============================================================================
-- Storage bucket for uploaded lecture materials
-- ============================================================================
-- Bucket id/name and the policy below are namespaced with `recallloop-` since
-- `storage.objects` and its policies are shared across every app in this
-- Supabase project.

insert into storage.buckets (id, name, public)
values ('recallloop-materials', 'recallloop-materials', false)
on conflict (id) do nothing;

drop policy if exists "RecallLoop users manage files in their own folder" on storage.objects;
create policy "RecallLoop users manage files in their own folder"
  on storage.objects for all
  using (bucket_id = 'recallloop-materials' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'recallloop-materials' and (storage.foldername(name))[1] = auth.uid()::text);

-- ============================================================================
-- Auto-create a profile row on signup
-- ============================================================================
--
-- Named distinctly (not `handle_new_user` / `on_auth_user_created`) because
-- `auth.users` is shared across every app in this Supabase project - a
-- generically named trigger could collide with (and silently replace)
-- another app's signup trigger of the same name.

create or replace function public.handle_new_recallloop_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.recallloop_profiles (user_id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_recallloop on auth.users;
create trigger on_auth_user_created_recallloop
  after insert on auth.users
  for each row execute function public.handle_new_recallloop_user();
