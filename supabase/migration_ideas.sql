-- Recipe ideas migration.
-- Run once in the Supabase SQL editor AFTER migration_shared_book.sql and migration_guest_mode.sql. Safe to re-run.
-- What it does:
--   1. ideas table (title, description, up to 4 photos, tags placeholder, is_public default false)
--   2. signed-in family can read every idea; only the owner can add / edit / delete
--   3. signed-out visitors can read only ideas marked public
--   4. private "idea-photos" bucket: family reads all, guests read only photos of public ideas
--   5. profiles: also readable by guests for people who published an idea

-- 1. table ------------------------------------------------------------------
create table if not exists public.ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  photo_paths text[] not null default array[]::text[],   -- paths in the "idea-photos" bucket
  tags text[] not null default array[]::text[],          -- placeholder, e.g. 'tried' / 'not tried' later
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists ideas_user_id_idx on public.ideas (user_id);
create index if not exists ideas_public_idx on public.ideas (is_public) where is_public;

-- set_updated_at() is created in schema.sql; recreate it here so this file also works on its own
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists ideas_set_updated_at on public.ideas;
create trigger ideas_set_updated_at
  before update on public.ideas
  for each row execute function public.set_updated_at();

alter table public.ideas enable row level security;

-- 2 + 3. policies -------------------------------------------------------------
drop policy if exists "ideas: family read" on public.ideas;
drop policy if exists "ideas: public read" on public.ideas;
drop policy if exists "ideas: owner insert" on public.ideas;
drop policy if exists "ideas: owner update" on public.ideas;
drop policy if exists "ideas: owner delete" on public.ideas;
create policy "ideas: family read" on public.ideas
  for select to authenticated using (true);
create policy "ideas: public read" on public.ideas
  for select to anon using (is_public);
create policy "ideas: owner insert" on public.ideas
  for insert to authenticated with check (auth.uid() = user_id);
create policy "ideas: owner update" on public.ideas
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "ideas: owner delete" on public.ideas
  for delete to authenticated using (auth.uid() = user_id);

-- 4. idea-photos bucket (private; signed links) --------------------------------
insert into storage.buckets (id, name, public)
  values ('idea-photos', 'idea-photos', false)
  on conflict (id) do nothing;

drop policy if exists "idea-photos: family read" on storage.objects;
drop policy if exists "idea-photos: public ideas read" on storage.objects;
drop policy if exists "idea-photos: owner insert" on storage.objects;
drop policy if exists "idea-photos: owner update" on storage.objects;
drop policy if exists "idea-photos: owner delete" on storage.objects;
create policy "idea-photos: family read" on storage.objects
  for select to authenticated using (bucket_id = 'idea-photos');
create policy "idea-photos: public ideas read" on storage.objects
  for select to anon
  using (
    bucket_id = 'idea-photos'
    and exists (
      select 1 from public.ideas i
      where i.is_public and storage.objects.name = any (i.photo_paths)
    )
  );
create policy "idea-photos: owner insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'idea-photos' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "idea-photos: owner update" on storage.objects
  for update to authenticated
  using (bucket_id = 'idea-photos' and auth.uid()::text = (storage.foldername(name))[1])
  with check (bucket_id = 'idea-photos' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "idea-photos: owner delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'idea-photos' and auth.uid()::text = (storage.foldername(name))[1]);

-- 5. guests can read the name + chibi of people who published an idea ----------
drop policy if exists "profiles: public authors read" on public.profiles;
create policy "profiles: public authors read" on public.profiles
  for select to anon
  using (
    exists (select 1 from public.recipes r where r.user_id = profiles.id and r.is_public)
    or exists (select 1 from public.bakes b where b.user_id = profiles.id and b.is_public)
    or exists (select 1 from public.ideas i where i.user_id = profiles.id and i.is_public)
  );
