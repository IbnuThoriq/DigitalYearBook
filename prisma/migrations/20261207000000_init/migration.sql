-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('SISWA', 'ADMIN');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('VERIFIED', 'PENDING');

-- CreateEnum
CREATE TYPE "AlbumStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'SISWA',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "students" (
    "id" TEXT NOT NULL,
    "nisn" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "class_group" TEXT NOT NULL,
    "major" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "quote" TEXT NOT NULL,
    "image_url" TEXT NOT NULL,
    "instagram_url" TEXT,
    "portfolio_url" TEXT,
    "verification" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    "auth_user_id" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "students_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "privacy_settings" (
    "id" TEXT NOT NULL,
    "student_id" TEXT NOT NULL,
    "public_profile" BOOLEAN NOT NULL DEFAULT true,
    "signatures" BOOLEAN NOT NULL DEFAULT true,
    "downloads" BOOLEAN NOT NULL DEFAULT false,
    "notifications" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "privacy_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invite_codes" (
    "id" TEXT NOT NULL,
    "code_hash" TEXT NOT NULL,
    "used_by_user_id" TEXT,
    "used_at" TIMESTAMPTZ(6),
    "expires_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "invite_codes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "albums" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "jp" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "location" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "cover_url" TEXT NOT NULL,
    "status" "AlbumStatus" NOT NULL DEFAULT 'DRAFT',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "albums_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "album_photos" (
    "id" TEXT NOT NULL,
    "album_id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "caption" TEXT NOT NULL DEFAULT '',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_gallery" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "album_photos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "album_contributors" (
    "album_id" TEXT NOT NULL,
    "student_id" TEXT NOT NULL,

    CONSTRAINT "album_contributors_pkey" PRIMARY KEY ("album_id","student_id")
);

-- CreateTable
CREATE TABLE "signatures" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "class_group" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "target_student_id" TEXT,
    "user_id" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "signatures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "managed_files" (
    "id" TEXT NOT NULL,
    "owner_student_id" TEXT,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "url" TEXT NOT NULL,
    "storage_key" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "managed_files_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "detail" TEXT NOT NULL,
    "actor_user_id" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app_settings" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "app_settings_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "students_nisn_key" ON "students"("nisn");

-- CreateIndex
CREATE UNIQUE INDEX "students_auth_user_id_key" ON "students"("auth_user_id");

-- CreateIndex
CREATE INDEX "students_verification_idx" ON "students"("verification");

-- CreateIndex
CREATE INDEX "students_class_group_idx" ON "students"("class_group");

-- CreateIndex
CREATE UNIQUE INDEX "privacy_settings_student_id_key" ON "privacy_settings"("student_id");

-- CreateIndex
CREATE UNIQUE INDEX "invite_codes_code_hash_key" ON "invite_codes"("code_hash");

-- CreateIndex
CREATE UNIQUE INDEX "albums_slug_key" ON "albums"("slug");

-- CreateIndex
CREATE INDEX "albums_status_featured_idx" ON "albums"("status", "featured");

-- CreateIndex
CREATE INDEX "albums_date_idx" ON "albums"("date" DESC);

-- CreateIndex
CREATE INDEX "album_photos_album_id_sort_order_idx" ON "album_photos"("album_id", "sort_order");

-- CreateIndex
CREATE INDEX "signatures_target_student_id_created_at_idx" ON "signatures"("target_student_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "managed_files_owner_student_id_idx" ON "managed_files"("owner_student_id");

-- CreateIndex
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs"("created_at" DESC);

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_auth_user_id_fkey" FOREIGN KEY ("auth_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "privacy_settings" ADD CONSTRAINT "privacy_settings_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invite_codes" ADD CONSTRAINT "invite_codes_used_by_user_id_fkey" FOREIGN KEY ("used_by_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "album_photos" ADD CONSTRAINT "album_photos_album_id_fkey" FOREIGN KEY ("album_id") REFERENCES "albums"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "album_contributors" ADD CONSTRAINT "album_contributors_album_id_fkey" FOREIGN KEY ("album_id") REFERENCES "albums"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "album_contributors" ADD CONSTRAINT "album_contributors_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "signatures" ADD CONSTRAINT "signatures_target_student_id_fkey" FOREIGN KEY ("target_student_id") REFERENCES "students"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "signatures" ADD CONSTRAINT "signatures_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "managed_files" ADD CONSTRAINT "managed_files_owner_student_id_fkey" FOREIGN KEY ("owner_student_id") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_user_id_fkey" FOREIGN KEY ("actor_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- ============================================================================
-- Row Level Security (RLS) — pertahanan akses langsung via PostgREST/anon.
-- Aplikasi server (Prisma sebagai postgres) tetap melewati RLS by design;
-- policy di bawah melindungi akses anon/authenticated langsung.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'ADMIN', false)
$$;

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.privacy_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invite_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.album_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.album_contributors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.signatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.managed_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- users: baca milik sendiri / admin semua
DROP POLICY IF EXISTS users_own_read ON public.users;
CREATE POLICY users_own_read ON public.users
  FOR SELECT TO anon, authenticated
  USING (id = auth.uid()::text OR public.is_admin());
DROP POLICY IF EXISTS users_admin_all ON public.users;
CREATE POLICY users_admin_all ON public.users
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- students: publik hanya yang terverifikasi; pemilik dan admin penuh
DROP POLICY IF EXISTS students_read ON public.students;
CREATE POLICY students_read ON public.students
  FOR SELECT TO anon, authenticated
  USING (verification = 'VERIFIED' OR auth_user_id = auth.uid()::text OR public.is_admin());
DROP POLICY IF EXISTS students_admin_insert ON public.students;
CREATE POLICY students_admin_insert ON public.students
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS students_update_own_or_admin ON public.students;
CREATE POLICY students_update_own_or_admin ON public.students
  FOR UPDATE TO authenticated
  USING (auth_user_id = auth.uid()::text OR public.is_admin())
  WITH CHECK (auth_user_id = auth.uid()::text OR public.is_admin());
DROP POLICY IF EXISTS students_admin_delete ON public.students;
CREATE POLICY students_admin_delete ON public.students
  FOR DELETE TO authenticated
  USING (public.is_admin());

-- privacy_settings: hanya pemilik (lewat students) atau admin
DROP POLICY IF EXISTS privacy_own_or_admin ON public.privacy_settings;
CREATE POLICY privacy_own_or_admin ON public.privacy_settings
  FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.students s WHERE s.id = privacy_settings.student_id AND s.auth_user_id = auth.uid()::text)
    OR public.is_admin()
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.students s WHERE s.id = privacy_settings.student_id AND s.auth_user_id = auth.uid()::text)
    OR public.is_admin()
  );

-- invite_codes: hanya admin (akses lain via service role di server)
DROP POLICY IF EXISTS invite_codes_admin_all ON public.invite_codes;
CREATE POLICY invite_codes_admin_all ON public.invite_codes
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- albums: publik hanya published; admin penuh
DROP POLICY IF EXISTS albums_public_read ON public.albums;
CREATE POLICY albums_public_read ON public.albums
  FOR SELECT TO anon, authenticated
  USING (status = 'PUBLISHED' OR public.is_admin());
DROP POLICY IF EXISTS albums_admin_all ON public.albums;
CREATE POLICY albums_admin_all ON public.albums
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- album_photos & album_contributors: ikut status album induk
DROP POLICY IF EXISTS album_photos_public_read ON public.album_photos;
CREATE POLICY album_photos_public_read ON public.album_photos
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (SELECT 1 FROM public.albums a WHERE a.id = album_photos.album_id AND (a.status = 'PUBLISHED' OR public.is_admin()))
  );
DROP POLICY IF EXISTS album_photos_admin_all ON public.album_photos;
CREATE POLICY album_photos_admin_all ON public.album_photos
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS album_contributors_public_read ON public.album_contributors;
CREATE POLICY album_contributors_public_read ON public.album_contributors
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (SELECT 1 FROM public.albums a WHERE a.id = album_contributors.album_id AND (a.status = 'PUBLISHED' OR public.is_admin()))
  );
DROP POLICY IF EXISTS album_contributors_admin_all ON public.album_contributors;
CREATE POLICY album_contributors_admin_all ON public.album_contributors
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- signatures: publik boleh membaca & mengirim (dengan validasi panjang),
-- admin boleh mengelola
DROP POLICY IF EXISTS signatures_public_read ON public.signatures;
CREATE POLICY signatures_public_read ON public.signatures
  FOR SELECT TO anon, authenticated
  USING (true);
DROP POLICY IF EXISTS signatures_insert_public ON public.signatures;
CREATE POLICY signatures_insert_public ON public.signatures
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    char_length(name) >= 3
    AND char_length(class_group) >= 2
    AND char_length(message) BETWEEN 10 AND 280
  );
DROP POLICY IF EXISTS signatures_admin_all ON public.signatures;
CREATE POLICY signatures_admin_all ON public.signatures
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- managed_files: hanya pemilik (lewat students) atau admin
DROP POLICY IF EXISTS managed_files_own_or_admin ON public.managed_files;
CREATE POLICY managed_files_own_or_admin ON public.managed_files
  FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.students s WHERE s.id = managed_files.owner_student_id AND s.auth_user_id = auth.uid()::text)
    OR public.is_admin()
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.students s WHERE s.id = managed_files.owner_student_id AND s.auth_user_id = auth.uid()::text)
    OR public.is_admin()
  );

-- audit_logs: hanya admin
DROP POLICY IF EXISTS audit_logs_admin_read ON public.audit_logs;
CREATE POLICY audit_logs_admin_read ON public.audit_logs
  FOR SELECT TO authenticated
  USING (public.is_admin());
DROP POLICY IF EXISTS audit_logs_admin_insert ON public.audit_logs;
CREATE POLICY audit_logs_admin_insert ON public.audit_logs
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

-- app_settings: publik boleh membaca (isi non-rahasia), admin menulis
DROP POLICY IF EXISTS app_settings_public_read ON public.app_settings;
CREATE POLICY app_settings_public_read ON public.app_settings
  FOR SELECT TO anon, authenticated
  USING (true);
DROP POLICY IF EXISTS app_settings_admin_all ON public.app_settings;
CREATE POLICY app_settings_admin_all ON public.app_settings
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Grant minimal agar PostgREST (anon/authenticated) bisa memakai policy di atas.
-- service_role melewati RLS tetapi tetap diberikan hak akses tabel.
GRANT SELECT ON public.students, public.albums, public.album_photos, public.album_contributors, public.signatures, public.app_settings TO anon, authenticated;
GRANT INSERT ON public.signatures TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.users, public.students, public.privacy_settings, public.invite_codes, public.albums, public.album_photos, public.album_contributors, public.signatures, public.managed_files, public.audit_logs, public.app_settings TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;

-- ============================================================================
-- Storage buckets
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('avatars', 'avatars', true),
  ('album-photos', 'album-photos', true),
  ('kelola-files', 'kelola-files', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS avatars_public_read ON storage.objects;
CREATE POLICY avatars_public_read ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id IN ('avatars', 'album-photos'));

DROP POLICY IF EXISTS kelola_files_owner_rw ON storage.objects;
CREATE POLICY kelola_files_owner_rw ON storage.objects
  FOR ALL TO authenticated
  USING (
    bucket_id = 'kelola-files'
    AND (split_part(name, '/', 1) = auth.uid()::text::text OR public.is_admin())
  )
  WITH CHECK (
    bucket_id = 'kelola-files'
    AND (split_part(name, '/', 1) = auth.uid()::text::text OR public.is_admin())
  );

