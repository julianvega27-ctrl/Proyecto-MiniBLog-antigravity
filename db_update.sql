-- Add new columns to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS username text,
ADD COLUMN IF NOT EXISTS avatar_url text,
ADD COLUMN IF NOT EXISTS updated_at timestamp default now();

-- Enable moddatetime extension if possible (optional)
-- CREATE EXTENSION IF NOT EXISTS moddatetime;
-- CREATE TRIGGER update_profiles_modtime
--   BEFORE UPDATE ON profiles
--   FOR EACH ROW
--   EXECUTE PROCEDURE moddatetime(updated_at);

-- Create Avatars Bucket
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- Storage Policies for Avatars
create policy "Avatar images are publicly accessible."
  on storage.objects for select
  using ( bucket_id = 'avatars' );

create policy "Anyone can upload an avatar."
  on storage.objects for insert
  with check ( bucket_id = 'avatars' );
  
create policy "Anyone can update their own avatar."
  on storage.objects for update
  using ( bucket_id = 'avatars' );
