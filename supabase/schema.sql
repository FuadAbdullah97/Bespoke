-- ============================================================================
-- Bespoke — Production Database Schema
-- ============================================================================
-- This file is the source of truth for the Supabase Postgres schema.
-- It is safe to re-run: every statement is idempotent (drop-if-exists guards).
--
-- Structure:
--   1. Extensions
--   2. Tables (brand_profiles, saved_designs, favorite_templates, download_history)
--   3. Updated-at trigger helper
--   4. Row Level Security policies
--   5. Storage bucket + policies (logos)
--   6. New-user trigger (auth.users -> brand_profiles)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Extensions
-- ----------------------------------------------------------------------------
create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 2. Tables
-- ----------------------------------------------------------------------------

-- brand_profiles: one row per user, created automatically on signup.
create table if not exists public.brand_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  business_name text,
  logo_url text,
  primary_color text not null default '#1A1A1A',
  secondary_color text not null default '#4B4B4B',
  accent_color text not null default '#C9A227',
  neutral_color text not null default '#F5F5F0',
  text_color text not null default '#1A1A1A',
  qr_color text not null default '#1A1A1A',
  border_color text not null default '#E5E5E0',
  typography text not null default 'modern',
  website text,
  instagram text,
  phone text,
  address text,
  review_link text,
  preferred_template_id text,
  email_preferences jsonb not null default '{"productUpdates": true, "reviewTips": true, "marketing": false}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.brand_profiles is 'One brand profile per authenticated user. Created automatically via handle_new_user trigger.';

-- Forward-compatible for databases created before `email_preferences` existed.
alter table public.brand_profiles
  add column if not exists email_preferences jsonb not null default '{"productUpdates": true, "reviewTips": true, "marketing": false}'::jsonb;

-- saved_designs: user-configured QR card designs. Configuration only, never rendered assets.
create table if not exists public.saved_designs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  template_id text not null,
  brand_profile_id uuid references public.brand_profiles (id) on delete set null,
  layout_settings jsonb not null default '{}'::jsonb,
  review_link text,
  design_version integer not null default 1,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.saved_designs is 'User-saved QR card configurations. Stores settings only, never exported files.';

-- favorite_templates: lightweight join table, composite primary key.
create table if not exists public.favorite_templates (
  user_id uuid not null references auth.users (id) on delete cascade,
  template_id text not null,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, template_id)
);

comment on table public.favorite_templates is 'Templates a user has favorited.';

-- download_history: lightweight audit log of exports. No analytics during MVP.
create table if not exists public.download_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  design_id uuid references public.saved_designs (id) on delete set null,
  download_type text not null check (download_type in ('png', 'jpg', 'pdf', 'svg')),
  created_at timestamptz not null default timezone('utc', now())
);

comment on table public.download_history is 'Record of design exports for history/analytics purposes.';

-- ----------------------------------------------------------------------------
-- Indexes
-- ----------------------------------------------------------------------------
create index if not exists saved_designs_user_id_idx on public.saved_designs (user_id);
create index if not exists saved_designs_brand_profile_id_idx on public.saved_designs (brand_profile_id);
create index if not exists download_history_user_id_idx on public.download_history (user_id);
create index if not exists download_history_design_id_idx on public.download_history (design_id);

-- ----------------------------------------------------------------------------
-- 3. Updated-at trigger helper
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists set_updated_at on public.brand_profiles;
create trigger set_updated_at
  before update on public.brand_profiles
  for each row execute procedure public.set_updated_at();

drop trigger if exists set_updated_at on public.saved_designs;
create trigger set_updated_at
  before update on public.saved_designs
  for each row execute procedure public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Row Level Security
-- ----------------------------------------------------------------------------
alter table public.brand_profiles enable row level security;
alter table public.saved_designs enable row level security;
alter table public.favorite_templates enable row level security;
alter table public.download_history enable row level security;

-- brand_profiles: users may only read/write their own row.
drop policy if exists "brand_profiles_select_own" on public.brand_profiles;
create policy "brand_profiles_select_own" on public.brand_profiles
  for select using (auth.uid() = id);

drop policy if exists "brand_profiles_insert_own" on public.brand_profiles;
create policy "brand_profiles_insert_own" on public.brand_profiles
  for insert with check (auth.uid() = id);

drop policy if exists "brand_profiles_update_own" on public.brand_profiles;
create policy "brand_profiles_update_own" on public.brand_profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "brand_profiles_delete_own" on public.brand_profiles;
create policy "brand_profiles_delete_own" on public.brand_profiles
  for delete using (auth.uid() = id);

-- saved_designs: users may only read/write their own rows.
drop policy if exists "saved_designs_select_own" on public.saved_designs;
create policy "saved_designs_select_own" on public.saved_designs
  for select using (auth.uid() = user_id);

drop policy if exists "saved_designs_insert_own" on public.saved_designs;
create policy "saved_designs_insert_own" on public.saved_designs
  for insert with check (auth.uid() = user_id);

drop policy if exists "saved_designs_update_own" on public.saved_designs;
create policy "saved_designs_update_own" on public.saved_designs
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "saved_designs_delete_own" on public.saved_designs;
create policy "saved_designs_delete_own" on public.saved_designs
  for delete using (auth.uid() = user_id);

-- favorite_templates: users may only read/write their own rows.
drop policy if exists "favorite_templates_select_own" on public.favorite_templates;
create policy "favorite_templates_select_own" on public.favorite_templates
  for select using (auth.uid() = user_id);

drop policy if exists "favorite_templates_insert_own" on public.favorite_templates;
create policy "favorite_templates_insert_own" on public.favorite_templates
  for insert with check (auth.uid() = user_id);

drop policy if exists "favorite_templates_delete_own" on public.favorite_templates;
create policy "favorite_templates_delete_own" on public.favorite_templates
  for delete using (auth.uid() = user_id);

-- download_history: users may only read/write their own rows. Immutable log (no update policy).
drop policy if exists "download_history_select_own" on public.download_history;
create policy "download_history_select_own" on public.download_history
  for select using (auth.uid() = user_id);

drop policy if exists "download_history_insert_own" on public.download_history;
create policy "download_history_insert_own" on public.download_history
  for insert with check (auth.uid() = user_id);

drop policy if exists "download_history_delete_own" on public.download_history;
create policy "download_history_delete_own" on public.download_history
  for delete using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 5. Storage: logos bucket
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'logos',
  'logos',
  true,
  5242880, -- 5 MB
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Logos are stored under a top-level folder matching the owner's user id,
-- e.g. logos/<user_id>/<filename>. Policies restrict writes to that folder
-- while allowing public read access so rendered cards can display the logo.
drop policy if exists "logos_public_read" on storage.objects;
create policy "logos_public_read" on storage.objects
  for select using (bucket_id = 'logos');

drop policy if exists "logos_authenticated_insert_own_folder" on storage.objects;
create policy "logos_authenticated_insert_own_folder" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "logos_authenticated_update_own_folder" on storage.objects;
create policy "logos_authenticated_update_own_folder" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "logos_authenticated_delete_own_folder" on storage.objects;
create policy "logos_authenticated_delete_own_folder" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ----------------------------------------------------------------------------
-- 6. New user trigger: auto-create a brand profile row
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.brand_profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
