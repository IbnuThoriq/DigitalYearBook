# Nexorika Digital Yearbook

Buku tahunan digital Angkatan XXIV — katalog profil siswa, album & kegiatan,
dan tanda tangan digital dalam satu aplikasi web.

## Teknologi

- Next.js 16.4.6 (App Router, Turbopack, Cache Components)
- React 19, TypeScript 5
- Tailwind CSS 4

## Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3000. Perintah lain:

```bash
npm run build   # build produksi
npm run start   # jalankan hasil build
npm run lint    # ESLint
npx tsc --noEmit
```

Untuk sitemap, robots, dan URL open-graph pada deployment sungguhan, atur
variabel environment berikut (opsional saat pengembangan lokal):

```bash
NEXT_PUBLIC_SITE_URL=https://domain-sekolah.example
```

## Menyiapkan database & auth

1. Salin `.env.example` ke `.env.local` lalu isi nilai Supabase dan Prisma.
2. Jalankan migrasi & seed:

```bash
npm run db:migrate
npm run db:seed
```

`db:seed` membuat akun auth (admin + siswa), data awal, dan pengaturan situs
di tabel `app_settings`. Kredensial demo dapat diubah lewat
`SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, dan `SEED_SISWA_PASSWORD`.

Catatan: `db:migrate` memakai **`prisma migrate deploy`**, bukan `migrate dev`.
Migration awal membuat objek khas Supabase (`auth`, `storage`, policy RLS),
sehingga tidak bisa diputar ulang di shadow database kosong — `migrate dev`
akan gagal dengan `P3006: schema "auth" does not exist`. Script `db:*` juga
memuat `.env.local` lewat `node --env-file` karena Prisma CLI tidak membaca
`.env.local` secara otomatis.

## Alur Aplikasi

1. **Login** (`/`) — masuk dengan NISN (siswa) atau email (admin). Kredensial
   diverifikasi Supabase Auth; peran diambil dari tabel `users`.
2. **Beranda** (`/beranda`) — highlight profil, galeri momen, kutipan, dan CTA
   ke tanda tangan.
3. **Katalog & detail profil** (`/profil`, `/profil/[nisn]`) — hanya menampilkan
   siswa berstatus `VERIFIED`.
4. **Album & kegiatan** (`/album`, `/album/[slug]`) — hanya album `PUBLISHED`
   yang tampil publik.
5. **Tanda tangan** (`/tanda-tangan`) — pesan disimpan ke tabel `signatures`
   lewat Server Action.
6. **Kelola** (`/kelola`) — terproteksi sesi siswa. Profil, privasi, dan berkas
   disimpan ke database; berkas diunggah ke bucket Supabase Storage
   `kelola-files` (privat, tautan ditandatangani ulang saat dibaca).
7. **Admin Console** (`/admin`) — terproteksi dan hanya untuk peran `ADMIN`.
   Perubahan siswa/album langsung tersimpan dan cache publik di-invalidasi.
8. **Registrasi** (`/registrasi`) — kode undangan divalidasi terhadap tabel
   `invite_codes` yang ter-hash, bukan konstanta di kode.
9. **Lupa sandi** (`/lupa-sandi`) — mengirim tautan reset sungguhan melalui
   Supabase Auth.

## Konten yang dikelola dari database

Konten yang dulu di-hardcode kini dibaca dari `app_settings` lewat
`lib/site-config.ts`: `site_milestones`, `site_timeline`,
`site_album_categories`, `site_contact_email`, `site_default_cover`,
`media_quota_mb`, dan `academic_year`. Ubah nilainya lewat Prisma Studio
(`npm run db:studio`) atau migration, lalu cache `settings` akan terbarui.

## Arsitektur singkat

- `lib/queries.ts` — query baca (Prisma) + tag `'use cache'`.
- `lib/actions.ts` — Server Action untuk semua tulis, dengan pemeriksaan sesi
  dan `updateTag()` agar halaman publik langsung segar.
- `lib/auth.ts` — helper sesi (`requireUser`, `requireAdmin`, `requireStudent`).
- `proxy.ts` — menyegarkan cookie sesi Supabase dan menutup rute privat.
- `lib/supabase/{client,server,admin}.ts` — klien browser, server, dan service
  role (hanya untuk server/seed).
