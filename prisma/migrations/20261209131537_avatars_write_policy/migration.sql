-- Bucket avatars sebelumnya hanya memiliki policy SELECT publik
-- (avatars_public_read), sehingga upload foto profil/sampul dari browser
-- sebagai authenticated selalu ditolak RLS. Policy ini memberi pemilik
-- folder (prefix path = auth.uid()) hak tulis penuh, meniru pola
-- kelola_files_owner_rw dari migrasi init.

DROP POLICY IF EXISTS avatars_owner_rw ON storage.objects;
CREATE POLICY avatars_owner_rw ON storage.objects
  FOR ALL TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (split_part(name, '/', 1) = auth.uid()::text::text OR public.is_admin())
  )
  WITH CHECK (
    bucket_id = 'avatars'
    AND (split_part(name, '/', 1) = auth.uid()::text::text OR public.is_admin())
  );
