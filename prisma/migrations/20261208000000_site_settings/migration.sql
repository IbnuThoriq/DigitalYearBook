-- Konten yang sebelumnya di-hardcode di komponen, dipindahkan ke app_settings.
-- AMAN dijalankan berulang: hanya mengisi key yang belum ada.

INSERT INTO "app_settings" ("key", "value", "updated_at")
VALUES
  ('site_milestones', '[{"month":"Mar","year":"2025","title":"Makrab & Inagurasi","text":"Api unggun pertama yang mempertemukan seluruh angkatan."},{"month":"Mei","year":"2025","title":"Ujian Praktik","text":"Proyek akhir di lab, malam panjang, dan presentasi."},{"month":"Jun","year":"2025","title":"Bakti Sosial","text":"Membawa bantuan dan belajar arti kepedulian."},{"month":"Jul","year":"2025","title":"Pentas Seni","text":"Panggung budaya kolaborasi seluruh kelas."},{"month":"Sep","year":"2025","title":"Study Tour","text":"Tiga hari perjalanan yang penuh cerita."},{"month":"Nov","year":"2025","title":"Wisuda","text":"Penutup manis dari perjalanan tiga tahun."}]', NOW()),
  ('site_timeline', '[{"year":"2021","title":"Awal Perjalanan","text":"Angkatan XXIV menapak kampus untuk pertama kali, penuh rasa penasaran."},{"year":"2022","title":"Kohesi Tim","text":"Persahabatan mengeras lewat proyek, tugas, dan canda di lorong kelas."},{"year":"2023","title":"Musim Menjelajah","text":"Study tour dan praktik lapangan memperluas cakrawala seangkatan."},{"year":"2024","title":"Musim Karya","text":"Kompetisi dan proyek akhir menjadi panggung tumbuhnya prestasi."},{"year":"2025","title":"Bunga Mekar","text":"Wisuda, arsip digital, dan halaman abadi yang kini sedang kaubaca."}]', NOW()),
  ('site_album_categories', '["Wisuda","Perjalanan","Olahraga","Seni","Akademik","Sosial"]', NOW()),
  ('site_contact_email', 'panitia@nexorika.sch.id', NOW()),
  ('site_default_cover', '/images/japanese-school.png', NOW())
ON CONFLICT ("key") DO NOTHING;
