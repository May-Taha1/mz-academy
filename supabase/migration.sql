-- ============================================================
-- MZ Academy — Migration v2
-- Paste this entire file into Supabase Dashboard → SQL Editor → Run
-- Safe to re-run: uses IF NOT EXISTS / ON CONFLICT where possible
-- ============================================================

-- ── 1. Profiles (one row per auth user) ─────────────────────
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text,
  department  text,
  is_admin    boolean not null default false,
  created_at  timestamptz not null default now()
);

-- The table may already exist from an earlier setup — make sure the
-- columns this app relies on are present.
alter table public.profiles add column if not exists is_admin   boolean not null default false;
alter table public.profiles add column if not exists department text;
alter table public.profiles add column if not exists full_name  text;

-- Auto-create a profile whenever a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for users that already exist
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;

-- Seed the admin account
update public.profiles set is_admin = true
where email = 'mai.ismail.taha@gmail.com';

-- Helper used by RLS policies (security definer avoids recursion)
create or replace function public.is_admin()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select coalesce(
    (select is_admin from public.profiles where id = auth.uid()),
    false
  );
$$;

-- ── 2. Categories ────────────────────────────────────────────
create table if not exists public.categories (
  id         uuid primary key default gen_random_uuid(),
  slug       text unique not null,
  name_en    text not null,
  name_ar    text not null,
  icon       text,
  sort_order int not null default 0
);

insert into public.categories (slug, name_en, name_ar, icon, sort_order) values
  ('ai-technology',        'AI and Technology',     'الذكاء الاصطناعي والتكنولوجيا', 'chip',    1),
  ('national-identity',    'National Identity',     'الهوية الوطنية',                 'flag',    2),
  ('leadership',           'Leadership',            'القيادة',                        'star',    3),
  ('pastoral-care',        'Pastoral Care',         'الرعاية الطلابية',               'heart',   4),
  ('teaching-learning',    'Teaching and Learning', 'التدريس والتعلم',                'book',    5)
on conflict (slug) do nothing;

-- ── 3. Courses — new columns ─────────────────────────────────
alter table public.courses add column if not exists category_id    uuid references public.categories(id);
alter table public.courses add column if not exists title_ar       text;
alter table public.courses add column if not exists description_ar text;
-- is_mandatory already exists; default it to false where null
update public.courses set is_mandatory = false where is_mandatory is null;
alter table public.courses alter column is_mandatory set default false;

-- ── 4. Course ↔ Department assignment ────────────────────────
-- A course with NO rows here is visible to everyone.
-- A course with rows is visible only to users whose profile.department matches.
create table if not exists public.course_departments (
  course_id  uuid not null references public.courses(id) on delete cascade,
  department text not null,
  primary key (course_id, department)
);

-- ── 5. Course materials (videos / PPTs / documents) ──────────
create table if not exists public.course_materials (
  id           uuid primary key default gen_random_uuid(),
  course_id    uuid not null references public.courses(id) on delete cascade,
  title_en     text not null,
  title_ar     text,
  type         text not null check (type in ('video','ppt','doc','pdf','link','other')),
  storage_path text,          -- path inside the course-materials bucket
  external_url text,          -- OR a direct URL (e.g. YouTube)
  sort_order   int not null default 0,
  created_at   timestamptz not null default now()
);

-- ── 6. Login tracking ─────────────────────────────────────────
create table if not exists public.login_events (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references auth.users(id) on delete cascade,
  email        text,
  logged_in_at timestamptz not null default now()
);
create index if not exists login_events_user_idx on public.login_events (user_id, logged_in_at desc);

-- ── 7. Per-material progress ──────────────────────────────────
create table if not exists public.material_progress (
  user_id      uuid not null references auth.users(id) on delete cascade,
  material_id  uuid not null references public.course_materials(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, material_id)
);

-- ── 8. Course completions / certificates ─────────────────────
create table if not exists public.course_completions (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  course_id      uuid not null references public.courses(id) on delete cascade,
  completed_at   timestamptz not null default now(),
  certificate_no text not null default upper(substr(md5(random()::text), 1, 10)),
  unique (user_id, course_id)
);

-- ── 9. Storage bucket for uploads ─────────────────────────────
insert into storage.buckets (id, name, public)
values ('course-materials', 'course-materials', true)
on conflict (id) do nothing;

-- Storage policies: everyone can read, only admins can write
drop policy if exists "materials public read"  on storage.objects;
drop policy if exists "materials admin insert" on storage.objects;
drop policy if exists "materials admin update" on storage.objects;
drop policy if exists "materials admin delete" on storage.objects;

create policy "materials public read" on storage.objects
  for select using (bucket_id = 'course-materials');
create policy "materials admin insert" on storage.objects
  for insert with check (bucket_id = 'course-materials' and public.is_admin());
create policy "materials admin update" on storage.objects
  for update using (bucket_id = 'course-materials' and public.is_admin());
create policy "materials admin delete" on storage.objects
  for delete using (bucket_id = 'course-materials' and public.is_admin());

-- ── 10. Row Level Security ────────────────────────────────────
alter table public.profiles           enable row level security;
alter table public.categories         enable row level security;
alter table public.course_departments enable row level security;
alter table public.course_materials   enable row level security;
alter table public.login_events       enable row level security;
alter table public.material_progress  enable row level security;
alter table public.course_completions enable row level security;

-- profiles
drop policy if exists "profiles read own or admin"  on public.profiles;
drop policy if exists "profiles update own"          on public.profiles;
drop policy if exists "profiles admin update"        on public.profiles;
create policy "profiles read own or admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles update own" on public.profiles
  for update using (id = auth.uid());
create policy "profiles admin update" on public.profiles
  for update using (public.is_admin());

-- categories: readable by all signed-in users, writable by admin
drop policy if exists "categories read"        on public.categories;
drop policy if exists "categories admin write" on public.categories;
create policy "categories read" on public.categories
  for select using (auth.role() = 'authenticated');
create policy "categories admin write" on public.categories
  for all using (public.is_admin());

-- course_departments
drop policy if exists "course_departments read"        on public.course_departments;
drop policy if exists "course_departments admin write" on public.course_departments;
create policy "course_departments read" on public.course_departments
  for select using (auth.role() = 'authenticated');
create policy "course_departments admin write" on public.course_departments
  for all using (public.is_admin());

-- course_materials
drop policy if exists "materials read"        on public.course_materials;
drop policy if exists "materials admin write" on public.course_materials;
create policy "materials read" on public.course_materials
  for select using (auth.role() = 'authenticated');
create policy "materials admin write" on public.course_materials
  for all using (public.is_admin());

-- login_events: users insert their own; only admin reads
drop policy if exists "login_events insert own" on public.login_events;
drop policy if exists "login_events admin read" on public.login_events;
create policy "login_events insert own" on public.login_events
  for insert with check (user_id = auth.uid());
create policy "login_events admin read" on public.login_events
  for select using (public.is_admin());

-- material_progress: own rows; admin can read all
drop policy if exists "progress own"        on public.material_progress;
drop policy if exists "progress admin read" on public.material_progress;
create policy "progress own" on public.material_progress
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "progress admin read" on public.material_progress
  for select using (public.is_admin());

-- course_completions: own rows; admin can read all
drop policy if exists "completions own"        on public.course_completions;
drop policy if exists "completions admin read" on public.course_completions;
create policy "completions own" on public.course_completions
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "completions admin read" on public.course_completions
  for select using (public.is_admin());

-- courses: make sure admins can manage them (read policy likely exists already)
drop policy if exists "courses admin write" on public.courses;
create policy "courses admin write" on public.courses
  for all using (public.is_admin());

-- Done ✔
