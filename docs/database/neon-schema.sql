-- FitOS Neon/Postgres schema
-- Run this in the Neon SQL editor before enabling DATABASE_URL in the app.

create extension if not exists pgcrypto;

create table if not exists app_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  name text not null default 'Athlete',
  height_cm double precision not null default 170,
  start_weight double precision not null default 84,
  target_weight double precision not null default 72,
  default_mode text not null default 'home' check (default_mode in ('gym', 'home')),
  home_equipment text[] not null default array['none'],
  start_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists user_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references app_users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references app_users(id) on delete cascade,
  log_date date not null,
  session_type text not null check (session_type in ('lower_cardio', 'full_hiit', 'steady_core', 'rest')),
  mode text not null default 'home' check (mode in ('gym', 'home')),
  exercises_completed jsonb not null default '{}'::jsonb,
  completion_pct integer not null default 0 check (completion_pct >= 0 and completion_pct <= 100),
  duration_mins integer,
  body_weight double precision,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, log_date)
);

create table if not exists body_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references app_users(id) on delete cascade,
  log_date date not null,
  weight_kg double precision,
  waist_cm double precision,
  hips_cm double precision,
  thigh_cm double precision,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, log_date)
);

create table if not exists progress_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references app_users(id) on delete cascade,
  photo_date date not null,
  angle text check (angle in ('front', 'side', 'back')),
  storage_path text,
  created_at timestamptz not null default now()
);

create table if not exists exercises (
  id text primary key,
  name text not null,
  target_muscle text,
  session_type text check (session_type in ('lower_cardio', 'full_hiit', 'steady_core')),
  sets integer,
  reps text,
  mode text not null default 'both' check (mode in ('gym', 'home', 'both')),
  gym_weight text,
  home_weight text,
  home_replaces text,
  posture_cues text[],
  media_type text check (media_type in ('video', 'gif', 'youtube', 'image', 'model')),
  media_url text,
  poster_url text,
  media_credit text,
  gif_url text,
  is_same_at_home boolean not null default false
);

create index if not exists user_sessions_token_hash_idx on user_sessions (token_hash);
create index if not exists user_sessions_user_id_idx on user_sessions (user_id);
create index if not exists workout_logs_user_date_idx on workout_logs (user_id, log_date desc);
create index if not exists body_metrics_user_date_idx on body_metrics (user_id, log_date desc);
create index if not exists progress_photos_user_date_idx on progress_photos (user_id, photo_date desc);
create index if not exists exercises_session_mode_idx on exercises (session_type, mode);

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists app_users_set_updated_at on app_users;
create trigger app_users_set_updated_at
before update on app_users
for each row execute function set_updated_at();

drop trigger if exists workout_logs_set_updated_at on workout_logs;
create trigger workout_logs_set_updated_at
before update on workout_logs
for each row execute function set_updated_at();

drop trigger if exists body_metrics_set_updated_at on body_metrics;
create trigger body_metrics_set_updated_at
before update on body_metrics
for each row execute function set_updated_at();

