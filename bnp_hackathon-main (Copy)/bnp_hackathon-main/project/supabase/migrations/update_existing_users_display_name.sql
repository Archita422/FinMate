-- Update existing users to set display_name from profiles.username
-- This fixes users who registered before we added display_name to metadata

-- Update auth.users to set raw_user_meta_data display_name from profiles.username
UPDATE auth.users u
SET raw_user_meta_data = COALESCE(raw_user_meta_data, '{}'::jsonb) || 
    jsonb_build_object(
      'display_name', COALESCE(p.username, split_part(u.email, '@', 1)),
      'full_name', COALESCE(p.username, split_part(u.email, '@', 1)),
      'username', COALESCE(p.username, split_part(u.email, '@', 1))
    )
FROM public.profiles p
WHERE u.id = p.id
  AND (
    raw_user_meta_data->>'display_name' IS NULL 
    OR raw_user_meta_data->>'display_name' = ''
  );

-- For users without profiles, set display_name from email
UPDATE auth.users u
SET raw_user_meta_data = COALESCE(raw_user_meta_data, '{}'::jsonb) || 
    jsonb_build_object(
      'display_name', split_part(email, '@', 1),
      'full_name', split_part(email, '@', 1),
      'username', split_part(email, '@', 1)
    )
WHERE NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = u.id)
  AND (
    raw_user_meta_data->>'display_name' IS NULL 
    OR raw_user_meta_data->>'display_name' = ''
  );

