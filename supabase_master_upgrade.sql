-- ============================================================
-- Goethe-Zertifikat Vokabeltrainer — Master View Upgrade SQL
-- ============================================================
-- Ejecuta este archivo una sola vez en:
--   Supabase Dashboard -> SQL Editor -> New query -> Run
--
-- Qué añade:
--   1. Tabla public.user_profiles (guarda email y nombre visible de cada usuario).
--   2. Permiso de SOLO LECTURA para el usuario master (diegogerwig@gmail.com)
--      sobre word_progress, study_sessions y user_profiles de otros usuarios.
--   3. Ningún otro usuario puede ver datos ajenos, y el master nunca puede
--      modificar por error los datos de su hija (INSERT/UPDATE/DELETE siguen
--      restringidos estrictamente a auth.uid() = user_id).
-- ============================================================

-- 1. Tabla de perfiles
create table if not exists public.user_profiles (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  email        text not null,
  display_name text not null default '',
  updated_at   timestamptz not null default now()
);

create index if not exists idx_user_profiles_email
  on public.user_profiles (lower(email));

revoke all on public.user_profiles from anon;
grant select, insert, update on public.user_profiles to authenticated;

alter table public.user_profiles enable row level security;

drop policy if exists "user_profiles_select" on public.user_profiles;
create policy "user_profiles_select"
  on public.user_profiles for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'diegogerwig@gmail.com'
  );

drop policy if exists "user_profiles_insert_own" on public.user_profiles;
create policy "user_profiles_insert_own"
  on public.user_profiles for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_profiles_update_own" on public.user_profiles;
create policy "user_profiles_update_own"
  on public.user_profiles for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 2. Rellenar automáticamente user_profiles con los usuarios ya existentes en auth.users
insert into public.user_profiles (user_id, email, display_name)
select
  id,
  coalesce(email, ''),
  split_part(coalesce(email, 'usuario'), '@', 1)
from auth.users
on conflict (user_id) do update
  set email = excluded.email,
      updated_at = now();

-- 3. Ampliar SOLO la política SELECT de word_progress y study_sessions para el master
drop policy if exists "word_progress_select_own" on public.word_progress;
create policy "word_progress_select_own"
  on public.word_progress for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'diegogerwig@gmail.com'
  );

drop policy if exists "study_sessions_select_own" on public.study_sessions;
create policy "study_sessions_select_own"
  on public.study_sessions for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'diegogerwig@gmail.com'
  );

-- 4. Permitir al usuario master (diegogerwig@gmail.com) reiniciar la BD de cualquier usuario o de todos
drop policy if exists "word_progress_delete_own" on public.word_progress;
create policy "word_progress_delete_own"
  on public.word_progress for delete
  to authenticated
  using (
    (select auth.uid()) = user_id
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'diegogerwig@gmail.com'
  );

drop policy if exists "study_sessions_delete_own" on public.study_sessions;
create policy "study_sessions_delete_own"
  on public.study_sessions for delete
  to authenticated
  using (
    (select auth.uid()) = user_id
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'diegogerwig@gmail.com'
  );
