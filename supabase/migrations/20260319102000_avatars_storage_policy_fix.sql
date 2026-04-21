-- Fix RLS policies for avatar uploads
-- Our client uploads to: user-<userId>/<timestamp>-avatar.<ext>

DROP POLICY IF EXISTS "avatars_insert_own" ON storage.objects;
CREATE POLICY "avatars_insert_own"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars'
  AND split_part(name, '/', 1) = ('user-' || auth.uid()::text)
);

DROP POLICY IF EXISTS "avatars_update_own" ON storage.objects;
CREATE POLICY "avatars_update_own"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars'
  AND split_part(name, '/', 1) = ('user-' || auth.uid()::text)
)
WITH CHECK (
  bucket_id = 'avatars'
  AND split_part(name, '/', 1) = ('user-' || auth.uid()::text)
);

DROP POLICY IF EXISTS "avatars_delete_own" ON storage.objects;
CREATE POLICY "avatars_delete_own"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'avatars'
  AND split_part(name, '/', 1) = ('user-' || auth.uid()::text)
);

