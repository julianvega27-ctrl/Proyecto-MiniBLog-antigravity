-- Drop previous tables if they exist to start fresh with new requirements
drop table if exists public.posts_categories cascade;
drop table if exists public.categories cascade;
drop table if exists public.tags cascade;
drop table if exists public.post_tags cascade;

-- 1. Create Categories Table
create table public.categories (
  id uuid default gen_random_uuid() primary key,
  name text unique not null,
  slug text unique not null,
  created_at timestamp with time zone default now() not null
);

-- 2. Create Tags Table
create table public.tags (
  id uuid default gen_random_uuid() primary key,
  name text unique not null,
  slug text unique not null,
  created_at timestamp with time zone default now() not null
);

-- 3. Modify Posts Table to add category_id
-- We check if column exists first to avoid errors on re-run, or just add it if strictly new.
-- Using simple alter since we want to enforce relationship.
do $$ 
begin 
  if not exists (select 1 from information_schema.columns where table_name='posts' and column_name='category_id') then
    alter table public.posts add column category_id uuid references public.categories(id) on delete set null;
  end if;
end $$;

-- 4. Create Post_Tags Pivot Table
create table public.post_tags (
  post_id uuid references public.posts(id) on delete cascade not null,
  tag_id uuid references public.tags(id) on delete cascade not null,
  created_at timestamp with time zone default now() not null,
  primary key (post_id, tag_id)
);

-- 5. RLS Policies

-- Categories: Public read, Authenticated insert/update/delete (Simplified for now, ideally Admin only)
alter table public.categories enable row level security;
create policy "Categories are viewable by everyone" on public.categories for select using (true);
create policy "Authenticated users can insert categories" on public.categories for insert with check (auth.role() = 'authenticated');
create policy "Authenticated users can update categories" on public.categories for update using (auth.role() = 'authenticated');
create policy "Authenticated users can delete categories" on public.categories for delete using (auth.role() = 'authenticated');

-- Tags: Public read, Authenticated insert/update/delete
alter table public.tags enable row level security;
create policy "Tags are viewable by everyone" on public.tags for select using (true);
create policy "Authenticated users can insert tags" on public.tags for insert with check (auth.role() = 'authenticated');
create policy "Authenticated users can update tags" on public.tags for update using (auth.role() = 'authenticated');
create policy "Authenticated users can delete tags" on public.tags for delete using (auth.role() = 'authenticated');

-- Post_Tags: Viewable by everyone, insertable by authenticated
alter table public.post_tags enable row level security;
create policy "Post Tags are viewable by everyone" on public.post_tags for select using (true);
create policy "Authenticated users can manage post tags" on public.post_tags for all using (auth.role() = 'authenticated');

-- 6. Indexes
create index idx_categories_slug on public.categories(slug);
create index idx_tags_slug on public.tags(slug);
create index idx_post_tags_post_id on public.post_tags(post_id);
create index idx_post_tags_tag_id on public.post_tags(tag_id);

-- 7. Helper Function for Slug Generation (optional, logic can be in frontend, but good to have constraint)
-- For now we rely on frontend sending the slug, or trigger. Let's keep it simple: Frontend generates slug.

-- 8. Seed Data
insert into public.categories (name, slug) values
  ('Technology', 'technology'),
  ('Lifestyle', 'lifestyle'),
  ('Education', 'education'),
  ('Art', 'art'),
  ('Music', 'music'),
  ('Travel', 'travel')
on conflict (name) do nothing;

insert into public.tags (name, slug) values
  ('react', 'react'),
  ('frontend', 'frontend'),
  ('backend', 'backend'),
  ('tutorial', 'tutorial'),
  ('news', 'news')
on conflict (name) do nothing;
