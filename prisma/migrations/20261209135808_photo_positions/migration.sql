-- Penyesuaian posisi foto profil dan sampul (geser atas/bawah) di halaman
-- Kelola Profil. cover_url membuat sampul bisa per-mahasiswa (sebelumnya
-- sampul hanya dari site default dan tidak tersimpan).
ALTER TABLE public.students
  ADD COLUMN IF NOT EXISTS cover_url text,
  ADD COLUMN IF NOT EXISTS avatar_pos_y integer NOT NULL DEFAULT 50,
  ADD COLUMN IF NOT EXISTS cover_pos_y integer NOT NULL DEFAULT 50;
