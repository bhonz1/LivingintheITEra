-- Add access_level to admins: course & section scopes the admin can manage.
-- Run once in Supabase Dashboard → SQL Editor.
-- Empty array means the admin is unrestricted (all sections).

alter table public.admins
  add column if not exists access_level text[] not null default '{}';

comment on column public.admins.access_level is
  'Course & section values the admin may manage (e.g. {BSIT 1A, BSIT 2B}). Empty = all sections.';

alter table public.admins
  add column if not exists superadmin boolean not null default false;

comment on column public.admins.superadmin is
  'Full-access admin — sees Accounts in the nav-bar and can manage other admin accounts.';

-- Important: flag your own account as superadmin or you lose the Accounts nav item:
-- update public.admins set superadmin = true where id = 1;
