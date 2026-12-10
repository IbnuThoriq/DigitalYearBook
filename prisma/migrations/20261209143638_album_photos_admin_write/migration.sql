-- Bucket album-photos sebelumnya hanya memiliki policy SELECT publik
-- (avatars_public_read mencakup bucket ini), sehingga upload cover dan
-- foto album dari browser tidak bisa dilakukan sama sekali. Policy ini
-- memberi admin (public.is_admin()) hak tulis penuh pada bucket tersebut.
-- Baca publik tetap lewat avatars_public_read.

DROP POLICY IF EXISTS album_photos_admin_rw ON storage.objects;
CREATE POLICY album_photos_admin_rw ON storage.objects
  FOR ALL TO authenticated
  USING (
    bucket_id = 'album-photos'
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id = 'album-photos'
    AND public.is_admin()
  );
