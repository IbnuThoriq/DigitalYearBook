import type { Metadata } from "next";
import Link from "next/link";
import PageBackground from "@/components/PageBackground";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Kebijakan Privasi | Nexorika Yearbook",
  description:
    "Kebijakan privasi Nexorika Digital Yearbook — data apa yang dikumpulkan, bagaimana penggunaannya, siapa yang bisa melihat profilmu, dan hakmu sebagai mahasiswa Kelas R71.",
};

const SECTIONS: { icon: string; title: string; paragraphs: string[] }[] = [
  {
    icon: "database",
    title: "Data yang Dikumpulkan",
    paragraphs: [
      "Nexorika Yearbook menyimpan data yang kamu berikan untuk buku tahunan digital Kelas R71: nama, NPM, kelas, program studi, peran, kutipan kelulusan, foto profil, dan tautan sosial yang kamu isi di halaman Kelola Profil & File.",
      "Selain itu, panitia mengelola album dan dokumentasi kegiatan (judul, tanggal, lokasi, deskripsi, cover, dan foto), serta tanda tangan digital dan pesan yang kamu kirim melalui halaman Tanda Tangan & Pesan Digital beserta nama, kelas, dan tujuannya.",
    ],
  },
  {
    icon: "auto_stories",
    title: "Penggunaan Data",
    paragraphs: [
      "Data di atas digunakan semata-mata untuk menyusun dan menampilkan buku tahunan digital Kelas R71: katalog profil mahasiswa, album & kegiatan, dan tembok tanda tangan antar kawan seangkatan.",
      "Data tidak dijual, tidak disewakan, dan tidak digunakan untuk iklan pihak ketiga. Alamat email hanya dipakai untuk keperluan akun dan pemberitahuan yang kamu aktifkan sendiri di pengaturan privasi.",
    ],
  },
  {
    icon: "visibility",
    title: "Siapa yang Bisa Melihat Datamu",
    paragraphs: [
      "Secara bawaan profilmu dapat dilihat rekan seangkatan di katalog profil. Kamu dapat membatasinya kapan saja lewat tab Privasi & Keamanan di halaman Kelola Profil & File: visibilitas profil publik, penerimaan tanda tangan digital, unduhan foto resolusi tinggi, dan notifikasi email.",
      "Panitia buku tahunan dapat melihat data profil dan berkasmu untuk keperluan kurasi, verifikasi, dan penerbitan buku tahunan.",
    ],
  },
  {
    icon: "folder_open",
    title: "Berkas & Foto yang Kamu Unggah",
    paragraphs: [
      "Berkas yang kamu simpan di halaman Kelola bersifat privat — hanya kamu dan panitia yang dapat mengakses arsip tersebut. Foto dokumentasi kegiatan yang diterbitkan panitia tampil di album publik angkatan.",
      "Pastikan foto yang kamu unggah atau kirimkan sebagai dokumentasi sudah mendapat izin dari orang-orang yang ada di dalamnya.",
    ],
  },
  {
    icon: "verified_user",
    title: "Hak Kamu sebagai Mahasiswa",
    paragraphs: [
      "Kamu bisa memperbarui profil, foto, kutipan, dan berkasmu kapan saja melalui halaman Kelola Profil & File, serta mengubah pengaturan privasimu di tab Privasi & Keamanan.",
      "Bila ingin profilmu disembunyikan dari katalog, gunakan pengajuan penonaktifan di halaman yang sama — tindakan ini memerlukan persetujuan panitia. Untuk perubahan lain atau penghapusan data, hubungi panitia melalui kontak di halaman Bantuan.",
    ],
  },
  {
    icon: "lock",
    title: "Keamanan Akun",
    paragraphs: [
      "Jaga kerahasiaan NPM dan kata sandimu, dan gunakan perangkat pribadi saat mengaktifkan pilihan “Ingat akun saya” di halaman masuk.",
      "Ganti kata sandi secara berkala melalui tombol Ubah Kata Sandi di tab Privasi & Keamanan. Bila lupa kata sandi, gunakan halaman Lupa Kata Sandi atau hubungi panitia untuk dibantu.",
    ],
  },
];

export default function PrivasiPage() {
  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#fdf6ec] font-body-md text-[#4a3732] antialiased">
      <PageBackground variant="washi" />

      <div className="relative z-10 flex min-h-screen w-full flex-col">
        <SiteHeader active="privasi" theme="paper" />

        <main className="flex-1 pt-20">
          <section className="relative overflow-hidden">
            <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#f4d9c4]/50 blur-[100px]" />
            <div className="pointer-events-none absolute -right-20 top-32 h-80 w-80 rounded-full bg-[#eec9d4]/45 blur-[110px]" />

            <div className="relative z-10 mx-auto w-full max-w-[1360px] px-5 pb-12 pt-12 sm:px-8 lg:px-12 lg:pt-16">
              <div className="mb-6 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#e8c4c0] bg-white/75 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#b04350] shadow-sm backdrop-blur-md">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#c84a5b]" />
                  Kebijakan Privasi • Kelas R71
                </span>
                <span className="h-px w-8 bg-[#d9bda9]" />
                <span className="font-jp text-xs tracking-widest text-[#b5766a]">
                  令和七年度
                </span>
              </div>

              <h1 className="text-balance text-3xl font-bold leading-[1.08] tracking-tight text-[#4a3732] sm:text-5xl lg:text-6xl">
                Kebijakan{" "}
                <span className="font-serif italic text-[#c25b80]">
                  Privasi.
                </span>
              </h1>

              <div className="mt-5 flex items-center gap-4">
                <div className="animate-line h-px w-12 bg-[#c84a5b]/70" />
                <p className="text-xs font-medium tracking-[0.22em] text-[#b06a6e] sm:text-sm">
                  プライバシー — KENANGANMU, DATAMU, KENDALIMU
                </p>
              </div>

              <p className="mt-5 max-w-xl text-sm leading-8 text-[#7b646e] sm:text-base">
                Halaman ini menjelaskan data apa yang dikumpulkan Nexorika
                Digital Yearbook, bagaimana penggunaannya, siapa yang bisa
                melihatnya, dan hakmu sebagai pemilik data. Terakhir
                diperbarui: Desember 2026.
              </p>
            </div>
          </section>

          <div className="mx-auto w-full max-w-[1360px] space-y-6 px-5 pb-20 sm:px-8 lg:px-12">
            {SECTIONS.map((section) => (
              <section
                key={section.title}
                className="washi-paper relative overflow-hidden rounded-3xl border border-[#e6d4c4] p-7 shadow-[0_35px_90px_-40px_rgba(90,55,40,0.5)] sm:p-10"
              >
                <div className="absolute left-0 top-0 h-1.5 w-full bg-gradient-to-r from-[#c84a5b] via-[#e0a0a8] to-transparent" />
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f9e5e2] text-[#b04350]">
                    <span className="material-symbols-outlined text-xl">
                      {section.icon}
                    </span>
                  </span>
                  <div>
                    <h2 className="font-mincho text-xl font-bold text-[#4a3732] sm:text-2xl">
                      {section.title}
                    </h2>
                    {section.paragraphs.map((paragraph) => (
                      <p
                        key={paragraph.slice(0, 32)}
                        className="mt-3 max-w-3xl text-sm leading-8 text-[#7b646e]"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              </section>
            ))}

            <section className="relative overflow-hidden rounded-3xl border border-[#e8c4c0] bg-gradient-to-r from-[#b04350] via-[#c25b80] to-[#d9889c] p-7 shadow-[0_24px_60px_-24px_rgba(176,67,80,0.65)] sm:p-10">
              <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/15 blur-3xl" />
              <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                <div className="max-w-xl">
                  <h2 className="font-mincho text-xl font-bold text-white sm:text-2xl">
                    Pertanyaan tentang Privasi?
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-white/85">
                    Hubungi panitia buku tahunan melalui Pusat Bantuan —
                    sertakan nama dan NPM agar permintaanmu cepat ditindak.
                  </p>
                </div>
                <Link
                  href="/bantuan"
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#a4424f] shadow-[0_10px_25px_-10px_rgba(0,0,0,0.35)] transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    help
                  </span>
                  Buka Pusat Bantuan
                </Link>
              </div>
            </section>
          </div>
        </main>

        <SiteFooter theme="paper" />
      </div>
    </div>
  );
}
