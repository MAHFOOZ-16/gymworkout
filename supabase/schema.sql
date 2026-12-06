create table profiles (
  id uuid references auth.users primary key,
  name text default 'Athlete',
  height_cm float default 170,
  start_weight float default 84,
  target_weight float default 72,
  default_mode text default 'gym',
  home_equipment text[] default array['none'],
  start_date date default now(),
  created_at timestamptz default now()
);

create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

create table workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  log_date date not null,
  session_type text not null,
  mode text not null default 'gym',
  exercises_completed jsonb default '{}',
  completion_pct int default 0,
  duration_mins int,
  body_weight float,
  notes text,
  created_at timestamptz default now(),
  unique(user_id, log_date)
);

create table body_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  log_date date not null,
  weight_kg float,
  waist_cm float,
  hips_cm float,
  thigh_cm float,
  created_at timestamptz default now(),
  unique(user_id, log_date)
);

create table progress_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  photo_date date not null,
  angle text,
  storage_path text,
  created_at timestamptz default now()
);

create table exercises (
  id text primary key,
  name text not null,
  target_muscle text,
  session_type text,
  sets int,
  reps text,
  mode text default 'both',
  gym_weight text,
  home_weight text,
  home_replaces text,
  posture_cues text[],
  gif_url text,
  is_same_at_home boolean default false
);

alter table profiles enable row level security;
alter table workout_logs enable row level security;
alter table body_metrics enable row level security;
alter table progress_photos enable row level security;

create policy "Users manage own profile" on profiles for all using (auth.uid() = id);
create policy "Users manage own logs" on workout_logs for all using (auth.uid() = user_id);
create policy "Users manage own metrics" on body_metrics for all using (auth.uid() = user_id);
create policy "Users manage own photos" on progress_photos for all using (auth.uid() = user_id);
create policy "Anyone reads exercises" on exercises for select using (true);
