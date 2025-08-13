-- Basic auth handled by Supabase Auth.
-- Profiles table (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  display_name text,
  avatar_key text,
  is_premium boolean default false,
  gems integer default 0,
  created_at timestamp with time zone default now()
);

-- Missions master
create table if not exists public.missions (
  id uuid primary key default gen_random_uuid(),
  branch text not null,
  title text not null,
  description text not null,
  rarity text check (rarity in ('common','uncommon','rare','legendary')) default 'common',
  premium boolean default false,
  unlock_predicate jsonb default '{}'::jsonb,
  icon_key text,
  created_at timestamp with time zone default now()
);

-- User mission progress
create table if not exists public.user_missions (
  user_id uuid references auth.users(id) on delete cascade,
  mission_id uuid references public.missions(id) on delete cascade,
  status text check (status in ('locked','available','done')) default 'available',
  completed_at timestamp with time zone,
  primary key (user_id, mission_id)
);

-- Simple RLS
alter table public.profiles enable row level security;
alter table public.missions enable row level security;
alter table public.user_missions enable row level security;

-- Policies
create policy "profiles read own" on public.profiles for select using (auth.uid() = id);
create policy "profiles update own" on public.profiles for update using (auth.uid() = id);
create policy "missions read all" on public.missions for select using (true);
create policy "user_missions read own" on public.user_missions for select using (auth.uid() = user_id);
create policy "user_missions write own" on public.user_missions for insert with check (auth.uid() = user_id);
create policy "user_missions update own" on public.user_missions for update using (auth.uid() = user_id);
