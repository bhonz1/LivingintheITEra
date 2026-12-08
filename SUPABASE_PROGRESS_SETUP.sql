-- =========================================================
-- student_chapter_progress table — GE IT "Living in the IT Era"
-- Run in Supabase Dashboard → SQL Editor
-- =========================================================

create table if not exists public.student_chapter_progress (
  id                bigint generated always as identity primary key,
  student_id        bigint not null references public.students(id) on delete cascade,
  chapter_id        bigint not null references public.chapter_settings(chapter_id) on delete cascade,
  completed_lessons jsonb not null default '[]'::jsonb,
  survey_response   smallint,
  essay_answer      text,
  score             numeric(5,2),
  completed_at      timestamptz,
  updated_at        timestamptz not null default now(),
  unique (student_id, chapter_id)
);

create index if not exists student_chapter_progress_chapter_id_idx
  on public.student_chapter_progress (chapter_id);

alter table public.student_chapter_progress enable row level security;

-- No RLS policies: the table is invisible to the browser.
-- Student reads/writes go through /api/progress scoped to the
-- signed-in student's own rows; admin reads/scoring go through
-- /api/admin-records. Both use the secret key server-side.

-- If the old student_progress table exists from a previous setup,
-- remove it after confirming it holds no data you need:
-- drop table if exists public.student_progress;
