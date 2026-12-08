-- =========================================================
-- attendance table — GE IT "Living in the IT Era"
-- Run in Supabase Dashboard → SQL Editor
-- =========================================================

begin;

grant usage on schema public to anon, authenticated;

create table if not exists public.attendance (
  id             bigint generated always as identity primary key,
  student_id     bigint not null references public.students(id) on delete cascade,
  course_section text not null,
  date           date not null,
  time           time not null,
  status         text not null default 'present'
                 check (status in ('present', 'absent', 'late', 'excused')),
  remarks        text,
  created_at     timestamptz not null default now()
);

create index if not exists attendance_student_id_idx
  on public.attendance (student_id);

create index if not exists attendance_section_date_idx
  on public.attendance (course_section, date);

alter table public.attendance enable row level security;

-- No RLS policies: the table is invisible to the browser.
-- Admin reads/writes go through /api/admin-attendance using the
-- secret key server-side, same pattern as student_chapter_progress.

commit;
