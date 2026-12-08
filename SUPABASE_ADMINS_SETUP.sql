-- Admins table for the portal administrator login
-- Run this in Supabase Dashboard -> SQL Editor.

begin;

grant usage on schema public to anon, authenticated;

-- Required for extensions.crypt()/extensions.gen_salt() password hashing.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.admins (
  id bigint generated always as identity primary key,
  username text not null unique,
  password_hash text not null,
  email text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_login timestamptz
);

alter table public.admins enable row level security;
-- No policies: the table is not readable or writable from the client.
-- Admin verification must happen server-side (e.g., a route handler
-- using the service role key) or through RPC.

-- Seed admin: username "beast", password "admin123" (stored as a bcrypt hash).
insert into public.admins (username, password_hash, email, is_active)
values (
  'beast',
  extensions.crypt('admin123', extensions.gen_salt('bf')),
  'vp_gabayanjr@nvsu.edu.ph',
  true
)
on conflict (username) do nothing;

commit;

----------------------------------------------------------------------
-- Admin login function: verifies username + password against the
-- bcrypt hash and stamps last_login. Runs as the function owner
-- (security definer) so it bypasses RLS — callers never see the hash.
----------------------------------------------------------------------

create or replace function public.verify_admin_login(p_username text, p_password text)
returns table (id bigint, username text, email text)
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  return query
    update public.admins a
    set last_login = now()
    where a.username = p_username
      and a.is_active
      and a.password_hash = extensions.crypt(p_password, a.password_hash)
    returning a.id, a.username, a.email;
end;
$$;

revoke all on function public.verify_admin_login(text, text) from public;
grant execute on function public.verify_admin_login(text, text) to anon, authenticated;

-- Lightweight existence check used by the login form to show
-- "username found / not found" below the username field.
create or replace function public.admin_username_exists(p_username text)
returns boolean
language sql
security definer
stable
set search_path = public, extensions
as $$
  select exists (
    select 1 from public.admins a
    where a.username = p_username and a.is_active
  );
$$;

revoke all on function public.admin_username_exists(text) from public;
grant execute on function public.admin_username_exists(text) to anon, authenticated;
