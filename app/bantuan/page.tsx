import type { Metadata } from "next";
import Link from "next/link";
import PageBackground from "@/components/PageBackground";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { getSiteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Pusat Bantuan | Nexorika Yearbook",
  description:
    "Panduan masuk, panduan album & kegiatan, akun, dan kontak panitia Nexorika Digital Yearbook Kelas R71.",
};

const TOC = [
  { href: "#masuk", icon: "login", label: "Panduan Masuk" },
  { href: "#album", icon: "photo_library", label: "Panduan Album" },
  { href: "#akun", icon: "manage_accounts", label: "Akun & Kata Sandi" },
  { href: "#faq", icon: "help", label: "Pertanyaan Umum" },
  { href: "#kontak", icon: "contact_mail", label: "Kontak Panitia" },
];

const FAQS = [
  {
    question: "Tidak bisa masuk ke Nexorika Yearbook?",
    answer:
      "Pastikan kamu memilih peran yang benar (Mahasiswa atau Admin), memasukkan NPM/ID sesuai data dari panitia, dan menulis kata sandi dengan benar. Jika tetap gagal, hubungi panitia melalui kontak di halaman ini.",
  },
  {
    question: "Bagaimana cara memberi tanda tangan digital?",
    answer:
      "Buka halaman Tanda Tangan & Pesan Digital, isi nama, kelas, dan pesanmu, lalu klik Kirim Tanda Tangan. Pesanmu langsung muncul di tembok kenangan dan bisa ditemukan lewat pencarian nama atau kata kunci.",
  },
  {
    question: "Siapa yang bisa mengunggah album kegiatan?",
    answer:
      "Unggah dokumentasi khusus panitia buku tahunan melalui tombol Unggah Dokumentasi di halaman Album atau tab Album di Admin Console. Mahasiswa dan pengunjung cukup membuka serta membagikan album yang sudah diterbitkan.",
  },
  {
    question: "Kenapa album baru belum terlihat di katalog publik?",
    answer:
      "Periksa status album di Admin Console. Album berstatus Draft hanya tampil di dasbor panitia; ubah statusnya menjadi Published bila album sudah siap dibagikan ke seluruh angkatan.",
  },
  {
    question: "Lupa kata sandi atau belum punya akun?",
    answer:
      "Akun mahasiswa dibuat dan diaktifkan oleh panitia buku tahunan. Sampaikan nama dan NPM-mu melalui kontak panitia di halaman ini agar akunmu dibantu diperbarui atau diaktifkan.",
  },
];

function StepList({ steps }: { steps: string[] }) {
  return (
    <ol className="mt-4 space-y-3">
      {steps.map((step, index) => (
        <li key={index} className="flex items-start gap-3 text-sm leading-relaxed text-[#7b646e]">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#b04350] to-[#d2727c] text-[11px] font-bold text-white">
            {index + 1}
          </span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}

function SectionCard({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="washi-paper relative scroll-mt-28 overflow-hidden rounded-3xl border border-[#e6d4c4] p-7 shadow-[0_35px_90px_-40px_rgba(90,55,40,0.5)] sm:p-10"
    >
      <div className="absolute left-0 top-0 h-1.5 w-full bg-gradient-to-r from-[#c84a5b] via-[#e0a0a8] to-transparent" />
      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#b5766a]">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-mincho text-2xl font-bold text-[#4a3732] sm:text-3xl">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default async function BantuanPage() {
  const siteConfig = await getSiteConfig();

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#fdf6ec] font-body-md text-[#4a3732] antialiased">
      <PageBackground variant="washi" />

      <div className="relative z-10 flex min-h-screen w-full flex-col">
        <SiteHeader active="bantuan" theme="paper" />

        <main className="flex-1 pt-20">
          <section className="relative overflow-hidden">
            <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#f4d9c4]/50 blur-[100px]" />
            <div className="pointer-events-none absolute -right-20 top-32 h-80 w-80 rounded-full bg-[#eec9d4]/45 blur-[110px]" />

            <div className="relative z-10 mx-auto w-full max-w-[1360px] px-5 pb-12 pt-12 sm:px-8 lg:px-12 lg:pt-16">
              <div className="mb-6 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#e8c4c0] bg-white/75 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#b04350] shadow-sm backdrop-blur-md">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#c84a5b]" />
                  Pusat Bantuan • Kelas R71
                </span>
                <span className="h-px w-8 bg-[#d9bda9]" />
                <span className="font-jp text-xs tracking-widest text-[#b5766a]">
                  令和七年度
                </span>
              </div>

              <h1 className="text-balance text-3xl font-bold leading-[1.08] tracking-tight text-[#4a3732] sm:text-5xl lg:text-6xl">
                Kami Siap{" "}
                <span className="font-serif italic text-[#c25b80]">
                  Membantu.
                </span>
              </h1>

              <div className="mt-5 flex items-center gap-4">
                <div className="animate-line h-px w-12 bg-[#c84a5b]/70" />
                <p className="text-xs font-medium tracking-[0.22em] text-[#b06a6e] sm:text-sm">
                  困った時は — SAAT KAU KESULITAN, BACA DULU KE SINI
                </p>
              </div>

              <p className="mt-5 max-w-xl text-sm leading-8 text-[#7b646e] sm:text-base">
                Panduan masuk, panduan album &amp; kegiatan, bantuan akun, dan
                kontak panitia buku tahunan — semua dalam satu halaman.
              </p>

              <nav aria-label="Daftar isi bantuan" className="mt-8 flex flex-wrap gap-2.5">
                {TOC.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#e8c4c0] bg-white/75 px-4 py-2 text-xs font-semibold text-[#8a4a52] shadow-sm backdrop-blur-md transition-colors hover:border-[#c84a5b]/40 hover:bg-white hover:text-[#b04350]"
                  >
                    <span className="material-symbols-outlined text-base text-[#c84a5b]">
                      {item.icon}
                    </span>
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>
          </section>

          <div className="mx-auto w-full max-w-[1360px] space-y-8 px-5 pb-20 sm:px-8 lg:px-12">
            <SectionCard
              id="masuk"
              eyebrow="ログイン • Panduan Masuk"
              title="Cara Masuk ke Nexorika Yearbook"
            >
              <StepList
                steps={[
                  "Buka halaman masuk, lalu pilih peranmu: Mahasiswa untuk melihat kenangan kelas, atau Admin khusus panitia buku tahunan.",
                  "Masukkan NPM (untuk mahasiswa) atau ID Admin (untuk panitia) sesuai data yang diberikan panitia.",
                  "Masukkan kata sandi. Centang “Ingat akun saya di perangkat ini” bila kamu memakai perangkat pribadi.",
                  "Klik “Masuk ke E-Yearbook”. Mahasiswa diarahkan ke halaman Beranda, sedangkan Admin diarahkan ke Admin Console.",
                ]}
              />
              <p className="mt-5 text-sm leading-relaxed text-[#9d867d]">
                Belum punya akun aktivasi? Akun mahasiswa dibuatkan oleh panitia —
                lihat bagian Akun &amp; Kata Sandi atau hubungi kontak panitia di
                bawah.
              </p>
              <Link
                href="/"
                className="group mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-5 py-3 text-xs font-bold text-white shadow-[0_10px_25px_-10px_rgba(176,67,80,0.7)] transition-all hover:-translate-y-0.5 active:scale-[0.98]"
              >
                Buka Halaman Masuk
                <span className="material-symbols-outlined text-base transition-transform group-hover:translate-x-0.5">
                  arrow_forward
                </span>
              </Link>
            </SectionCard>

            <SectionCard
              id="album"
              eyebrow="写真 • Panduan Album"
              title="Panduan Album & Kegiatan"
            >
              <h3 className="mt-6 flex items-center gap-2 font-mincho text-lg font-bold text-[#4a3732]">
                <span className="material-symbols-outlined text-xl text-[#c84a5b]">
                  visibility
                </span>
                Melihat Album
              </h3>
              <StepList
                steps={[
                  "Buka menu Album & Kegiatan, lalu klik “Buka Album” pada kartu album yang ingin kamu lihat.",
                  "Setiap album memiliki alamat sendiri (misalnya /album/wisuda-angkatan-xxiv) — salin alamat itu untuk membagikan album tertentu ke kawan.",
                  "Di bagian bawah halaman detail terdapat album sebelumnya, album berikutnya, dan album terkait untuk melanjutkan kenangan.",
                ]}
              />

              <h3 className="mt-8 flex items-center gap-2 font-mincho text-lg font-bold text-[#4a3732]">
                <span className="material-symbols-outlined text-xl text-[#c84a5b]">
                  search
                </span>
                Mencari & Menyaring
              </h3>
              <StepList
                steps={[
                  "Gunakan kotak pencarian untuk mencari judul album, lokasi, atau kata kunci kegiatan.",
                  `Saring berdasarkan kategori: ${siteConfig.albumCategories.join(", ")}.`,
                  "Urutkan dengan Terbaru, Terlama, Nama (A–Z), atau Foto Terbanyak, lalu beralih antara tampilan grid dan list sesuai selera.",
                ]}
              />

              <h3 className="mt-8 flex items-center gap-2 font-mincho text-lg font-bold text-[#4a3732]">
                <span className="material-symbols-outlined text-xl text-[#c84a5b]">
                  photo_zoom_in
                </span>
                Melihat Foto Lebih Besar
              </h3>
              <StepList
                steps={[
                  "Klik foto pada galeri halaman detail album untuk membukanya dalam tampilan lightbox.",
                  "Berpindah foto dengan tombol panah di layar atau tombol ← dan → pada keyboard.",
                  "Tutup lightbox dengan tombol tutup atau tombol Esc. Bar thumbnail di bawah bisa diklik untuk lompat ke foto tertentu.",
                ]}
              />

              <h3 className="mt-8 flex items-center gap-2 font-mincho text-lg font-bold text-[#4a3732]">
                <span className="material-symbols-outlined text-xl text-[#c84a5b]">
                  cloud_upload
                </span>
                Mengunggah Dokumentasi — Khusus Panitia
              </h3>
              <StepList
                steps={[
                  "Masuk sebagai Admin, lalu buka tab Album. Kamu juga bisa memakai tombol “Unggah Dokumentasi” di halaman Album.",
                  "Klik “Buat Album”, kemudian isi judul, tanggal, lokasi, dan deskripsi — keempatnya wajib diisi.",
                  "Tentukan kategori, unggah cover dan foto-foto album dari form ini (pratinjau cover terlihat saat dipilih, URL cover juga masih bisa ditempel manual), dan isi caption tiap foto bila perlu.",
                  "Atur statusnya: Draft untuk arsip internal panitia, Published untuk album yang siap dibagikan ke angkatan. Aktifkan Featured bila album ini ingin ditampilkan sebagai album pilihan.",
                  "Klik Simpan. Album berstatus Published siap dibuka dari katalog Album & Kegiatan.",
                ]}
              />
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/album"
                  className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-5 py-3 text-xs font-bold text-white shadow-[0_10px_25px_-10px_rgba(176,67,80,0.7)] transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  Jelajahi Album
                  <span className="material-symbols-outlined text-base transition-transform group-hover:translate-x-0.5">
                    arrow_forward
                  </span>
                </Link>
                <Link
                  href="/admin?tab=albums"
                  className="inline-flex items-center gap-2 rounded-xl border border-white bg-white/80 px-5 py-3 text-xs font-semibold text-[#7b4d47] shadow-[0_10px_30px_-18px_rgba(90,50,70,0.5)] backdrop-blur-md transition-colors hover:bg-white"
                >
                  <span className="material-symbols-outlined text-base text-[#c84a5b]">
                    add_photo_alternate
                  </span>
                  Unggah Dokumentasi (Panitia)
                </Link>
              </div>
            </SectionCard>

            <SectionCard
              id="akun"
              eyebrow="アカウント • Akun & Kata Sandi"
              title="Akun, Profil & Kata Sandi"
            >
              <StepList
                steps={[
                  "Kelola profil dan berkasmu lewat menu Kelola Profil & File — perbarui foto, kutipan kelulusan, dan berkas kenanganmu.",
                  "Atur siapa yang boleh melihat profilmu di tab Privasi & Keamanan, lalu klik “Simpan Pengaturan”.",
                  "Untuk mengganti kata sandi, gunakan tombol “Ubah Kata Sandi” di tab Privasi & Keamanan halaman Kelola.",
                  "Lupa kata sandi atau belum punya akun? Akun mahasiswa dibuatkan panitia — sampaikan nama dan NPM-mu melalui kontak panitia di bawah agar dibantu.",
                ]}
              />
              <Link
                href="/kelola"
                className="group mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-5 py-3 text-xs font-bold text-white shadow-[0_10px_25px_-10px_rgba(176,67,80,0.7)] transition-all hover:-translate-y-0.5 active:scale-[0.98]"
              >
                Buka Kelola Profil & File
                <span className="material-symbols-outlined text-base transition-transform group-hover:translate-x-0.5">
                  arrow_forward
                </span>
              </Link>
            </SectionCard>

            <SectionCard
              id="faq"
              eyebrow="質問 • Pertanyaan Umum"
              title="Sering Ditanyakan"
            >
              <div className="mt-6 space-y-3">
                {FAQS.map((faq) => (
                  <details
                    key={faq.question}
                    className="group rounded-2xl border border-[#ead8df] bg-white/70 px-5 py-4 open:bg-white/90"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-[#4a2f3b] [&::-webkit-details-marker]:hidden">
                      {faq.question}
                      <span className="material-symbols-outlined shrink-0 text-lg text-[#c84a5b] transition-transform group-open:rotate-180">
                        expand_more
                      </span>
                    </summary>
                    <p className="mt-3 text-sm leading-relaxed text-[#8b717c]">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </SectionCard>

            <SectionCard
              id="kontak"
              eyebrow="連絡 • Kontak Panitia"
              title="Masih Butuh Bantuan?"
            >
              <div className="mt-6 flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#e8c4c0] bg-gradient-to-r from-[#b04350] via-[#c25b80] to-[#d9889c] p-6 text-white shadow-[0_24px_60px_-24px_rgba(176,67,80,0.65)] sm:p-8 sm:flex-row sm:items-center">
                <div className="max-w-xl">
                  <h3 className="font-mincho text-xl font-bold sm:text-2xl">
                    Hubungi Panitia Buku Tahunan
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/85">
                    Masalah masuk, aktivasi akun, atau dokumentasi yang belum
                    terarsip? Kirimkan pesanmu ke panitia angkatan — sertakan
                    nama dan NPM agar lebih cepat dibantu.
                  </p>
                </div>
                <a
                  href={`mailto:${siteConfig.contactEmail}?subject=Pertanyaan%20Pusat%20Bantuan%20Nexorika`}
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#a4424f] shadow-[0_10px_25px_-10px_rgba(0,0,0,0.35)] transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    mail
                  </span>
                  {siteConfig.contactEmail}
                </a>
              </div>
            </SectionCard>
          </div>
        </main>

        <SiteFooter theme="paper" />
      </div>
    </div>
  );
}
