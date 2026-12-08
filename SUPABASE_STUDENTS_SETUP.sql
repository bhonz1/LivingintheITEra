-- Students table for the portal registration + student login
-- Run this in Supabase Dashboard -> SQL Editor.

begin;

grant usage on schema public to anon, authenticated;

create table if not exists public.students (
  id bigint generated always as identity primary key,
  full_name text not null,
  student_number text not null unique,
  course_section text not null,
  email text not null unique,
  password_hash text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_login timestamptz
);

alter table public.students enable row level security;
-- No policies: the table is not readable or writable from the client.
-- Registration and login happen in server route handlers using the
-- secret key (app/api/register, app/api/student-login).

commit;
