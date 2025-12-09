-- Enable RLS on comments if not already
alter table public.comments enable row level security;

-- Drop existing delete policy if exists
drop policy if exists "Users can delete their own comments." on public.comments;

-- Create new comprehensive delete policy
-- Allows deletion if:
-- 1. The user is the author of the comment (user_id = auth.uid())
-- 2. The user is the owner of the post (post_id -> posts.user_id = auth.uid())
create policy "Users can delete comments (own or on own post)"
on public.comments for delete
using (
  auth.uid() = user_id
  or 
  exists (
    select 1 from public.posts
    where posts.id = comments.post_id
    and posts.user_id = auth.uid()
  )
);
