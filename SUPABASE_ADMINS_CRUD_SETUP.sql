-- Admin management functions (CRUD) for the admins table
-- Run this in Supabase Dashboard -> SQL Editor AFTER SUPABASE_ADMINS_SETUP.sql.
--
-- These functions are executable ONLY by service_role — the portal's
-- /api/admins route handlers call them with the secret key after verifying
-- the admin session cookie. They can never be called from the browser.

begin;

-- List all admins (never returns password_hash).
create or replace function public.admins_list()
returns table (
  id bigint,
  username text,
  email text,
  is_active boolean,
  last_login timestamptz,
  created_at timestamptz,
  updated_at timestamptz
)
language sql
security definer
stable
set search_path = public, extensions
as $$
  select a.id, a.username, a.email, a.is_active, a.last_login, a.created_at, a.updated_at
  from public.admins a
  order by a.id;
$$;

-- Create an admin (password is bcrypt-hashed in the database).
create or replace function public.admin_create(
  p_username text,
  p_password text,
  p_email text default null
)
returns bigint
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  new_id bigint;
begin
  insert into public.admins (username, password_hash, email, is_active)
  values (p_username, extensions.crypt(p_password, extensions.gen_salt('bf')), p_email, true)
  returning id into new_id;

  return new_id;
end;
$$;

-- Update an admin. Pass p_new_password = null/'' to keep the current password.
create or replace function public.admin_update(
  p_id bigint,
  p_username text,
  p_email text default null,
  p_is_active boolean default true,
  p_new_password text default null
)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  update public.admins a
  set
    username = p_username,
    email = p_email,
    is_active = p_is_active,
    updated_at = now(),
    password_hash = case
      when p_new_password is null or p_new_password = '' then a.password_hash
      else extensions.crypt(p_new_password, extensions.gen_salt('bf'))
    end
  where a.id = p_id;
end;
$$;

-- Delete an admin by id.
create or replace function public.admin_delete(p_id bigint)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  delete from public.admins a where a.id = p_id;
end;
$$;

-- Lock down: only the secret key (service_role) may execute these.
revoke all on function public.admins_list() from public;
revoke all on function public.admin_create(text, text, text) from public;
revoke all on function public.admin_update(bigint, text, text, boolean, text) from public;
revoke all on function public.admin_delete(bigint) from public;

grant execute on function public.admins_list() to service_role;
grant execute on function public.admin_create(text, text, text) to service_role;
grant execute on function public.admin_update(bigint, text, text, boolean, text) to service_role;
grant execute on function public.admin_delete(bigint) to service_role;

commit;
