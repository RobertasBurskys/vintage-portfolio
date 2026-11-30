-- LIUSTRA initial schema
-- Run in Supabase SQL Editor. Admin users are created/invited through Supabase Auth.
create extension if not exists pgcrypto;

create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  cover_image text,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.collections(id) on delete cascade,
  title text not null,
  slug text not null,
  description text,
  year_period text,
  origin text,
  material text,
  dimensions text,
  main_image text,
  images text[] not null default '{}',
  is_published boolean not null default false,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(collection_id, slug)
);

create index if not exists items_collection_id_idx on public.items(collection_id);
create index if not exists items_published_idx on public.items(is_published);
create index if not exists collections_published_idx on public.collections(is_published);

alter table public.collections enable row level security;
alter table public.items enable row level security;

-- Public visitors can only read published content.
drop policy if exists "Public can read published collections" on public.collections;
create policy "Public can read published collections" on public.collections
  for select using (is_published = true);

drop policy if exists "Public can read published items" on public.items;
create policy "Public can read published items" on public.items
  for select using (
    is_published = true and exists (
      select 1 from public.collections c
      where c.id = collection_id and c.is_published = true
    )
  );

-- Authenticated admins can manage all collection and item records.
-- Keep Supabase project signups disabled; create admin users yourself in Auth.
drop policy if exists "Authenticated users manage collections" on public.collections;
create policy "Authenticated users manage collections" on public.collections
  for all to authenticated using (true) with check (true);

drop policy if exists "Authenticated users manage items" on public.items;
create policy "Authenticated users manage items" on public.items
  for all to authenticated using (true) with check (true);

-- RLS policies filter rows but do not grant SQL table privileges.
grant usage on schema public to anon, authenticated;
grant select on public.collections, public.items to anon;
grant select, insert, update, delete on public.collections, public.items to authenticated;

-- Public image bucket. Use non-guessable filenames for uploaded assets.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('collection-images', 'collection-images', true, 15728640,
  array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do nothing;

drop policy if exists "Public can view collection images" on storage.objects;
create policy "Public can view collection images" on storage.objects
  for select using (bucket_id = 'collection-images');

drop policy if exists "Authenticated users upload collection images" on storage.objects;
create policy "Authenticated users upload collection images" on storage.objects
  for insert to authenticated with check (bucket_id = 'collection-images');

drop policy if exists "Authenticated users update collection images" on storage.objects;
create policy "Authenticated users update collection images" on storage.objects
  for update to authenticated using (bucket_id = 'collection-images') with check (bucket_id = 'collection-images');

drop policy if exists "Authenticated users delete collection images" on storage.objects;
create policy "Authenticated users delete collection images" on storage.objects
  for delete to authenticated using (bucket_id = 'collection-images');
