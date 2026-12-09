-- =========================================================
-- activities.is_enable — visibility toggle
-- Run in Supabase Dashboard → SQL Editor
-- =========================================================

alter table public.activities
  add column if not exists is_enable boolean not null default true;
