-- Inquiries table for the Contact Us page
-- Run this in Supabase Dashboard -> SQL Editor.
-- Anyone can submit an inquiry; submissions are reviewed in the
-- Supabase dashboard (no client-side read access).

begin;

grant usage on schema public to anon, authenticated;

create table if not exists public.inquiries (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.inquiries enable row level security;

-- Visitors (and signed-in users) can submit the contact form.
drop policy if exists "Anyone can send an inquiry" on public.inquiries;
create policy "Anyone can send an inquiry"
on public.inquiries
for insert
to anon, authenticated
with check (true);

grant insert on table public.inquiries to anon, authenticated;

commit;
