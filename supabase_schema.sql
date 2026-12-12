-- ============================================================
-- Goethe-Zertifikat Vokabeltrainer — Supabase Postgres Schema
-- ============================================================
-- Ejecuta este archivo una sola vez en:
--   Supabase Dashboard -> SQL Editor -> New query -> Run
--
-- Diseño:
--   1. public.word_progress  -> progreso por palabra (repetición espaciada)
--   2. public.study_sessions -> cada sesión individual con UUID único
--      (evita que dos equipos estudiando el mismo día se pisen tiempos o aciertos)
--   3. RLS estricto: cada usuario autenticado solo lee y modifica sus propias filas.
-- ============================================================

-- 1. Progreso por palabra
create table if not exists public.word_progress (
  user_id    uuid not null references auth.users (id) on delete cascade,
  word_id    text not null,
  seen       integer not null default 0 check (seen >= 0),
  ok         integer not null default 0 check (ok >= 0),
  wrong      integer not null default 0 check (wrong >= 0),
  streak     integer not null default 0 check (streak >= 0),
  box        smallint not null default 1 check (box between 1 and 5),
  last_seen  timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, word_id)
);

-- 2. Historial de sesiones de estudio (sin pérdida entre dispositivos)
create table if not exists public.study_sessions (
  session_id   uuid primary key,
  user_id      uuid not null references auth.users (id) on delete cascade,
  study_date   date not null,
  device_label text not null default '',
  started_at   timestamptz not null default now(),
  ended_at     timestamptz not null default now(),
  seconds      integer not null default 0 check (seconds >= 0),
  a1_sec       integer not null default 0 check (a1_sec >= 0),
  a2_sec       integer not null default 0 check (a2_sec >= 0),
  b1_sec       integer not null default 0 check (b1_sec >= 0),
  ok           integer not null default 0 check (ok >= 0),
  total        integer not null default 0 check (total >= 0),
  a1_ok        integer not null default 0 check (a1_ok >= 0),
  a1_tot       integer not null default 0 check (a1_tot >= 0),
  a2_ok        integer not null default 0 check (a2_ok >= 0),
  a2_tot       integer not null default 0 check (a2_tot >= 0),
  b1_ok        integer not null default 0 check (b1_ok >= 0),
  b1_tot       integer not null default 0 check (b1_tot >= 0),
  updated_at   timestamptz not null default now()
);

-- Índice para cargar sesiones ordenadas por usuario y fecha
create index if not exists idx_study_sessions_user_date
  on public.study_sessions (user_id, study_date desc, started_at desc);

-- 3. Permisos explícitos para Data API (solo usuarios autenticados)
revoke all on public.word_progress from anon;
revoke all on public.study_sessions from anon;

grant select, insert, update, delete on public.word_progress to authenticated;
grant select, insert, update, delete on public.study_sessions to authenticated;

-- 4. Row Level Security (RLS)
alter table public.word_progress enable row level security;
alter table public.study_sessions enable row level security;

-- Políticas para word_progress
drop policy if exists "word_progress_select_own" on public.word_progress;
create policy "word_progress_select_own"
  on public.word_progress for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "word_progress_insert_own" on public.word_progress;
create policy "word_progress_insert_own"
  on public.word_progress for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "word_progress_update_own" on public.word_progress;
create policy "word_progress_update_own"
  on public.word_progress for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "word_progress_delete_own" on public.word_progress;
create policy "word_progress_delete_own"
  on public.word_progress for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Políticas para study_sessions
drop policy if exists "study_sessions_select_own" on public.study_sessions;
create policy "study_sessions_select_own"
  on public.study_sessions for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "study_sessions_insert_own" on public.study_sessions;
create policy "study_sessions_insert_own"
  on public.study_sessions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "study_sessions_update_own" on public.study_sessions;
create policy "study_sessions_update_own"
  on public.study_sessions for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "study_sessions_delete_own" on public.study_sessions;
create policy "study_sessions_delete_own"
  on public.study_sessions for delete
  to authenticated
  using ((select auth.uid()) = user_id);
