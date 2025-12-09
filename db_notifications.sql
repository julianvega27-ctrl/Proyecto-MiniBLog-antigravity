-- Enable UUID extension if not exists
create extension if not exists "uuid-ossp";

-- 1. CLEANUP (Drop old objects to ensure schema match)
drop trigger if exists on_new_like on public.likes;
drop trigger if exists on_new_comment on public.comments;
drop function if exists public.handle_new_like();
drop function if exists public.handle_new_comment();
drop table if exists public.notifications cascade;

-- 2. CREATE TABLE
create table public.notifications (
  id uuid default uuid_generate_v4() primary key,
  receiver_id uuid references auth.users(id) on delete cascade not null,
  sender_id uuid references auth.users(id) on delete cascade not null,
  post_id uuid references public.posts(id) on delete cascade not null,
  type text not null check (type in ('like', 'comment')),
  is_read boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. ENABLE RLS
alter table public.notifications enable row level security;
alter table public.profiles enable row level security; -- Ensure profiles has RLS enabled

-- 4. POLICIES
-- Notifications: only receiver can see/edit
create policy "Users can view their own notifications."
  on public.notifications for select
  using ( auth.uid() = receiver_id );

create policy "Users can update their own notifications (mark as read)."
  on public.notifications for update
  using ( auth.uid() = receiver_id );

-- Profiles: PUBLIC (Crucial for showing sender name/avatar)
drop policy if exists "Public profiles are viewable by everyone." on public.profiles;
create policy "Public profiles are viewable by everyone." on public.profiles for select using ( true );

-- 5. FUNCTION: Handle Likes
create or replace function public.handle_new_like()
returns trigger as $$
declare
  post_owner_id uuid;
begin
  select user_id into post_owner_id from public.posts where id = new.post_id;

  -- Logic: Valid Post + Not Self-Like
  if post_owner_id is not null and post_owner_id != new.user_id then
    if not exists (
      select 1 from public.notifications 
      where receiver_id = post_owner_id 
      and sender_id = new.user_id 
      and post_id = new.post_id 
      and type = 'like'
    ) then
        insert into public.notifications (receiver_id, sender_id, post_id, type)
        values (post_owner_id, new.user_id, new.post_id, 'like');
    end if;
  end if;
  return new;
end;
$$ language plpgsql security definer;

-- 6. TRIGGER: Likes
create trigger on_new_like
  after insert on public.likes
  for each row execute procedure public.handle_new_like();

-- 7. FUNCTION: Handle Comments
create or replace function public.handle_new_comment()
returns trigger as $$
declare
  post_owner_id uuid;
begin
  select user_id into post_owner_id from public.posts where id = new.post_id;

  -- Logic: Valid Post + Not Self-Comment
  if post_owner_id is not null and post_owner_id != new.user_id then
    insert into public.notifications (receiver_id, sender_id, post_id, type)
    values (post_owner_id, new.user_id, new.post_id, 'comment');
  end if;
  return new;
end;
$$ language plpgsql security definer;

-- 8. TRIGGER: Comments
create trigger on_new_comment
  after insert on public.comments
  for each row execute procedure public.handle_new_comment();

-- 9. REALTIME
alter publication supabase_realtime add table public.notifications;
