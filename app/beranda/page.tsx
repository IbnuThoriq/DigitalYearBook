import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageBackground from "@/components/PageBackground";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Reveal from "@/components/Reveal";
import Parallax from "@/components/Parallax";
import TiltCard from "@/components/TiltCard";
import CountUp from "@/components/CountUp";
import MarqueeStrip from "@/components/MarqueeStrip";
import { getBerandaData } from "@/lib/queries";
import { getSiteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Beranda | Nexorika Yearbook",
  description:
    "Rumah kenangan digital Kelas R71 — jelajahi profil mahasiswa, album kegiatan, dan tandatangani memori kawan.",
};

export default async function BerandaPage() {
  const [data, siteConfig] = await Promise.all([
    getBerandaData(),
    getSiteConfig(),
  ]);
  const TIMELINE = siteConfig.timeline;
  const featuredStudents = data.featuredStudents;
  const quoteStudent = data.quoteStudent ?? featuredStudents[0];
  const verifiedPercent = data.stats.totalStudents
    ? Math.round((data.stats.verifiedStudents / data.stats.totalStudents) * 100)
    : 0;
  const stats = [
    {
      icon: "groups",
      label: "Total Mahasiswa",
      value: String(data.stats.totalStudents),
      note: "Kelas R71",
    },
    {
      icon: "verified",
      label: "Terkonfirmasi",
      value: `${verifiedPercent}%`,
      note: "Panitia Buku Tahunan",
    },
    {
      icon: "photo_library",
      label: "Album Kenangan",
      value: String(data.stats.publishedAlbums),
      note: "Kegiatan terarsip",
    },
    {
      icon: "draw",
      label: "Tanda Tangan",
      value: data.stats.signatures.toLocaleString("id-ID"),
      note: "Digital di halaman kawan",
    },
  ];
  const moments = data.moments;

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#fdf6ec] font-body-md text-[#4a3732] antialiased">
      <PageBackground variant="washi" />

      <div className="relative z-10 flex min-h-screen w-full flex-col">
        <SiteHeader active="beranda" theme="paper" />

        <main className="flex-1 pt-20">
          <section className="relative overflow-hidden">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#f4d9c4]/25 via-transparent to-[#fdf6ec]" />
            <div className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-[#f4d9c4]/50 blur-[100px]" />

            <div className="relative z-10 mx-auto grid w-full max-w-[1360px] grid-cols-1 items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12 lg:py-20">
              <div className="flex min-w-0 flex-col lg:col-span-7">
                <div
                  className="animate-rise mb-8 flex flex-wrap items-center gap-3"
                  style={{ animationDelay: "0.05s" }}
                >
                  <span className="rounded-full border border-[#e8c4c0] bg-white/75 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#b04350] shadow-sm backdrop-blur-md">
                    ✿ Official Graduation Edition
                  </span>
                  <span className="h-px w-8 bg-[#d2727c]/60" />
                  <span className="font-jp text-xs tracking-widest text-[#b5766a]">
                    令和七年度
                  </span>
                </div>

                <h1
                  className="animate-rise text-balance text-3xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl"
                  style={{ animationDelay: "0.12s" }}
                >
                  Rumah Kenangan
                  <span className="mt-1 block font-serif italic text-[#c25b80] sm:ml-3 sm:mt-0 sm:inline">
                    Kelas R71.
                  </span>
                </h1>

                <div
                  className="animate-rise mt-6 flex items-center gap-4"
                  style={{ animationDelay: "0.18s" }}
                >
                  <div className="animate-line h-px w-12 bg-[#d2727c]" />
                  <p className="text-xs font-medium tracking-[0.25em] text-[#b06a6e] sm:text-sm">
                    桜の記憶 — MEMORIES OF SAKURA
                  </p>
                </div>

                <p
                  className="animate-rise mt-6 max-w-xl text-sm leading-8 text-[#7b646e] sm:text-base"
                  style={{ animationDelay: "0.24s" }}
                >
                  Nexorika Yearbook adalah digital yearbook mahasiswa Teknik
                  Informatika UNINDRA Kelas R71 Angkatan 2023 — jelajahi profil
                  rekan seangkatan, buka album kegiatan, dan tinggalkan pesan
                  yang berarti.
                </p>

                <div
                  className="animate-rise mt-8 flex flex-wrap items-center gap-3"
                  style={{ animationDelay: "0.3s" }}
                >
                  <Link
                    href="/profil"
                    className="shine-btn group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-6 py-3.5 text-sm font-bold tracking-wide text-white shadow-[0_12px_28px_-12px_rgba(176,67,80,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-12px_rgba(176,67,80,0.85)] active:scale-[0.98]"
                  >
                    <span className="relative z-10">
                      Jelajahi Profil Angkatan
                    </span>
                    <span className="material-symbols-outlined relative z-10 text-lg transition-transform duration-300 group-hover:translate-x-1">
                      arrow_forward
                    </span>
                  </Link>

                  <a
                    href="#galeri-kenangan"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#e8d8c8] bg-white/80 px-6 py-3.5 text-sm font-semibold text-[#7b4d60] shadow-[0_10px_30px_-18px_rgba(90,50,70,0.5)] backdrop-blur-md transition-colors hover:bg-white"
                  >
                    <span className="material-symbols-outlined text-lg text-[#c84a5b]">
                      photo_library
                    </span>
                    Lihat Galeri Kenangan
                  </a>
                </div>

                <div
                  className="animate-rise mt-8 flex flex-wrap gap-2.5"
                  style={{ animationDelay: "0.36s" }}
                >
                  {[
                    { icon: "auto_stories", label: "E-Yearbook Interaktif" },
                    { icon: "history_edu", label: "Tanda Tangan Digital" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="inline-flex items-center gap-2 rounded-full border border-[#e8d8c8] bg-white/75 px-4 py-2.5 text-xs font-medium text-[#6d5661] shadow-sm backdrop-blur-md"
                    >
                      <span className="material-symbols-outlined text-base text-[#c84a5b]">
                        {item.icon}
                      </span>
                      {item.label}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex w-full justify-center lg:col-span-5 lg:justify-end">
                <Parallax className="w-full max-w-[420px]" distance={20}>
                  <div className="relative w-full">
                    <span
                      aria-hidden="true"
                      className="tape absolute -top-3 left-1/2 z-20 h-7 w-28 -translate-x-1/2 -rotate-2 rounded-sm"
                    />
                    <TiltCard className="relative">
                      <div className="animate-pop relative rotate-1 rounded-[26px] border border-white bg-white/90 p-3 shadow-[0_35px_80px_-30px_rgba(90,55,40,0.55)] backdrop-blur-xl">
                    <div className="relative h-60 overflow-hidden rounded-2xl sm:h-64">
                      <Image
                        src={siteConfig.defaultCover}
                        alt="Suasana kampus dan kenangan Kelas R71"
                        fill
                        preload
                        loading="eager"
                        sizes="(min-width: 1024px) 30vw, 90vw"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#3d2b35]/75 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                        <span className="rounded-full border border-white/40 bg-white/85 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[#b04350] backdrop-blur-md">
                          Kelas R71
                        </span>
                        <span className="rounded-full border border-white/40 bg-[#b04350]/80 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur-md">
                          2023 — 2027
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 px-3 py-4">
                      <div>
                        <p className="font-serif text-base italic leading-snug text-[#7b4d60]">
                          “Berpisah untuk melangkah, bersatu dalam memori.”
                        </p>
                        <p className="mt-1.5 flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#a88895]">
                          <span className="material-symbols-outlined text-xs text-[#c84a5b]">
                            verified
                          </span>
                          Terverifikasi
                        </p>
                      </div>
                      <span className="font-mincho text-3xl text-[#d9a0a8]">
                        桜
                      </span>
                      </div>
                      </div>
                    </TiltCard>

                    <div className="animate-drift mx-auto mt-5 flex w-fit items-center gap-3 rounded-2xl border border-[#e8d8c8] bg-white/80 px-4 py-3 shadow-[0_10px_30px_-18px_rgba(90,50,70,0.5)] backdrop-blur-md lg:mx-0">
                    <div className="flex -space-x-2">
                      {featuredStudents.map((student) => (
                        <div
                          key={student.id}
                          className="relative h-9 w-9 overflow-hidden rounded-full ring-2 ring-white"
                        >
                          <Image
                            src={student.image}
                            alt={student.name}
                            fill
                            sizes="36px"
                            className="object-cover"
                            style={{
                              objectPosition: `50% ${student.avatarPosY ?? 50}%`,
                            }}
                          />
                        </div>
                      ))}
                    </div>
                    <span className="text-[11px] text-[#b5766a]">
                      <strong className="font-semibold text-[#b04350]">
                        {data.stats.totalStudents}
                      </strong>{" "}
                      profil mahasiswa siap dijelajahi
                    </span>
                    </div>
                  </div>
                </Parallax>
              </div>
            </div>
          </section>

          <div className="relative bg-gradient-to-b from-transparent via-[#fdf6ec]/80 to-[#fdf6ec]">
            <section className="mx-auto w-full max-w-[1360px] px-5 py-12 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat, index) => (
                  <Reveal key={stat.label} className="h-full" delay={index * 70}>
                    <div className="card-lift group flex h-full items-start gap-4 rounded-2xl border border-[#e8d8c8] bg-[#fdf6ec]/90 p-5 shadow-[0_14px_40px_-24px_rgba(90,55,40,0.5)] backdrop-blur-md hover:border-[#e8c4c0] hover:shadow-[0_20px_50px_-24px_rgba(90,55,40,0.6)]">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#b04350] to-[#d2727c] text-white shadow-md">
                      <span className="material-symbols-outlined text-[20px]">
                        {stat.icon}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a88895]">
                        {stat.label}
                      </span>
                      <div className="text-2xl font-bold leading-tight text-[#4a3732]">
                        <CountUp value={stat.value} />
                      </div>
                      <span className="text-[11px] text-[#b9869a]">
                        {stat.note}
                      </span>
                    </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </section>

            <section className="mx-auto w-full max-w-[1360px] px-5 pb-16 sm:px-8 lg:px-12">
              <Reveal>
                <div className="mb-8 max-w-xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#e8c4c0] bg-white/80 px-3 py-1 text-[#b04350]">
                  <span className="material-symbols-outlined text-[14px]">
                    school
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                    Dosen &amp; Pembimbing
                  </span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-[#4a3732] sm:text-3xl">
                  Para{" "}
                  <span className="font-serif italic text-[#c25b80]">
                    Dosen Pembimbing
                  </span>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#8b717c] sm:text-base">
                  Wadah ini disiapkan untuk dosen wali dan dosen pengampu
                  Kelas R71 — nama dan foto dilengkapi oleh panitia.
                </p>
                </div>
              </Reveal>

              {siteConfig.lecturers.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {siteConfig.lecturers.map((lecturer, index) => (
                    <Reveal
                      key={`${lecturer.name}-${lecturer.role}`}
                      className="h-full"
                      delay={index * 70}
                    >
                      <article className="card-lift flex h-full items-center gap-4 rounded-2xl border border-[#e8d8c8] bg-[#fdf6ec]/90 p-5 shadow-[0_14px_40px_-24px_rgba(90,55,40,0.5)] backdrop-blur-md">
                      {lecturer.imageUrl ? (
                        <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full">
                          <Image
                            src={lecturer.imageUrl}
                            alt={lecturer.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </span>
                      ) : (
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#b04350] to-[#d2727c] font-serif text-base font-bold text-white shadow-md">
                          {lecturer.name
                            .split(" ")
                            .map((part) => part.charAt(0))
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-[#4a3732]">
                          {lecturer.name}
                        </h3>
                        <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#b06a6e]">
                          {lecturer.role}
                        </p>
                        </div>
                      </article>
                    </Reveal>
                  ))}
                </div>
              ) : (
                <Reveal>
                  <div className="rounded-2xl border border-dashed border-[#dcc3b0] bg-[#fdf6ec]/70 p-8 text-center backdrop-blur-md">
                  <span className="material-symbols-outlined mb-3 block text-3xl text-[#d9a0a8]">
                    person_search
                  </span>
                  <p className="font-semibold text-[#7b4d60]">
                    Segera dilengkapi panitia
                  </p>
                  <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#b5766a]">
                    Data dosen wali dan dosen pengampu Kelas R71 akan tampil
                    di sini setelah diisi oleh panitia.
                  </p>
                  </div>
                </Reveal>
              )}
            </section>

            <section className="mx-auto w-full max-w-[1360px] px-5 pb-16 sm:px-8 lg:px-12">
              <Reveal>
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div className="max-w-xl">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#e8c4c0] bg-white/80 px-3 py-1 text-[#b04350]">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#c84a5b]" />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                      Profil Pilihan
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight text-[#4a3732] sm:text-3xl">
                    Wajah-Wajah di Balik{" "}
                    <span className="font-serif italic text-[#c25b80]">
                      Kenangan
                    </span>
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#8b717c] sm:text-base">
                    Intip kutipan kelulusan dan jejak rekan seangkatan dalam
                    lembar abadi.
                  </p>
                </div>
                <Link
                  href="/profil"
                  className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#ecdfd2] bg-white/80 px-4 py-2 text-xs font-semibold text-[#b04350] transition-colors hover:bg-[#f9e5e2] sm:self-end"
                >
                  Lihat Semua Profil
                    <span className="material-symbols-outlined text-base">
                      arrow_forward
                    </span>
                  </Link>
                </div>
              </Reveal>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {featuredStudents.map((student, index) => (
                  <Reveal key={student.id} className="h-full" delay={(index % 3) * 70}>
                    <article className="card-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#e8d8c8] bg-[#fdf6ec]/90 p-6 shadow-[0_18px_45px_-26px_rgba(90,55,40,0.5)] backdrop-blur-md hover:border-[#e8c4c0]">
                    <div className="pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-[#eec9d4]/45 blur-xl transition-transform duration-500 group-hover:scale-150" />

                    <div className="relative">
                      <div className="mb-4 flex items-start justify-between gap-4">
                        <div className="relative shrink-0">
                          <div className="rounded-full bg-gradient-to-tr from-[#c84a5b] via-pink-300 to-[#d9889c] p-1 shadow-md transition-transform duration-300 group-hover:rotate-6">
                            <Image
                              alt={student.name}
                              width={72}
                              height={72}
                              className="h-[4.5rem] w-[4.5rem] rounded-full object-cover"
                              src={student.image}
                              style={{
                                objectPosition: `50% ${student.avatarPosY ?? 50}%`,
                              }}
                            />
                          </div>
                          <span className="absolute bottom-0 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#c84a5b] shadow-sm">
                            <span className="material-symbols-outlined text-xs">
                              local_florist
                            </span>
                          </span>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          <span className="rounded-full border border-[#e8c4c0] bg-[#f9e5e2] px-2.5 py-0.5 text-[10px] font-semibold text-[#b04350]">
                            {student.classGroup}
                          </span>
                          <span className="text-[10px] font-medium tracking-wide text-[#a88895]">
                            NPM {student.nisn}
                          </span>
                        </div>
                      </div>

                      <div className="mb-4">
                        <h3 className="text-lg font-semibold text-[#4a3732] transition-colors group-hover:text-[#b04350]">
                          {student.name}
                        </h3>
                        <p className="mt-0.5 text-[10px] uppercase tracking-wider text-[#a88895]">
                          {student.role}
                        </p>
                      </div>

                      <div className="relative rounded-xl border border-[#ecdfd2] bg-white/60 p-4">
                        <span className="material-symbols-outlined absolute right-3 top-2 text-lg text-[#d9a0a8]">
                          format_quote
                        </span>
                        <p className="pr-4 text-sm italic leading-relaxed text-[#7b5b68]">
                          {student.quote}
                        </p>
                      </div>
                    </div>

                    <div className="relative mt-6 flex items-center justify-between gap-2 border-t border-[#ecdfd2] pt-5">
                      <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[#a88895]">
                        <span className="material-symbols-outlined text-sm text-[#c84a5b]">
                          verified
                        </span>
                        Terverifikasi
                      </span>
                      <Link
                        href={`/profil/${student.nisn}`}
                        className="shine-btn group/btn inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#b04350] to-[#d2727c] px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_8px_20px_-10px_rgba(176,67,80,0.8)] transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84a5b]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#fdf6ec]"
                      >
                        Lihat Profil
                        <span className="material-symbols-outlined text-sm transition-transform duration-300 group-hover/btn:translate-x-0.5">
                          arrow_forward
                        </span>
                        </Link>
                    </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            </section>

            <section
              id="galeri-kenangan"
              className="mx-auto w-full max-w-[1360px] scroll-mt-28 px-5 pb-16 sm:px-8 lg:px-12"
            >
              <Reveal>
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div className="max-w-xl">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#e8c4c0] bg-white/80 px-3 py-1 text-[#b04350]">
                      <span className="material-symbols-outlined text-[14px]">
                        photo_library
                      </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                      Galeri Kenangan
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight text-[#4a3732] sm:text-3xl">
                    Album &amp;{" "}
                    <span className="font-serif italic text-[#c25b80]">
                      Momen Kegiatan
                    </span>
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#8b717c] sm:text-base">
                    Setiap detik perpisahan adalah bibit permulaan — inilah
                    momen yang tak lekang oleh waktu.
                  </p>
                </div>
                <Link
                  href="/album"
                  className="group inline-flex items-center gap-2 self-start rounded-full border border-[#ecdfd2] bg-white/80 px-4 py-2 shadow-sm transition-colors hover:bg-[#f9e5e2] sm:self-end"
                >
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#a88895]">
                    {data.stats.publishedAlbums} Album
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#c84a5b]" />
                  <span className="text-[10px] font-semibold text-[#b04350]">
                    Lihat Semua
                  </span>
                  <span className="material-symbols-outlined text-sm text-[#b04350] transition-transform group-hover:translate-x-0.5">
                      arrow_forward
                    </span>
                  </Link>
                </div>
              </Reveal>

              <div className="grid auto-rows-[160px] grid-cols-2 gap-4 sm:auto-rows-[180px] md:grid-cols-4">
                {moments.map((moment, index) => (
                  <Reveal
                    key={moment.title}
                    className={moment.featured ? "col-span-2 row-span-2" : ""}
                    delay={Math.min(index, 3) * 70}
                  >
                    <Link
                      href={`/album/${moment.slug}`}
                      aria-label={`Buka album ${moment.title}`}
                      className="group relative block h-full overflow-hidden rounded-2xl border border-white shadow-[0_14px_40px_-24px_rgba(90,55,40,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84a5b]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#fdf6ec]"
                    >
                    <Image
                      src={moment.image}
                      alt={moment.title}
                      fill
                      sizes={
                        moment.featured
                          ? "(min-width: 1024px) 50vw, 100vw"
                          : "(min-width: 1024px) 25vw, 50vw"
                      }
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#3d2b35]/90 via-[#3d2b35]/20 to-transparent" />
                    <span className="absolute bottom-0 left-0 right-0 block p-3 sm:p-4">
                      <span className="mb-1.5 inline-flex rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-[#b04350] backdrop-blur-sm">
                        {moment.tag}
                      </span>
                      <h3 className="font-semibold leading-tight text-white">
                        {moment.title}
                      </h3>
                      <span className="text-[10px] tracking-wider text-white/70">
                        {moment.date}
                      </span>
                      </span>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </section>

            <div
              aria-hidden="true"
              className="seigaiha-rose h-10 w-full opacity-70"
            />

            <section className="w-full border-y border-[#e8d8c8] bg-white/45 py-16 backdrop-blur-sm">
              <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
                <Reveal>
                  <div className="mb-10 max-w-xl">
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#e8c4c0] bg-white/80 px-3 py-1 text-[#b04350]">
                    <span className="material-symbols-outlined text-[14px]">
                      schedule
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                      Kilas Balik
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight text-[#4a3732] sm:text-3xl">
                    Perjalanan{" "}
                    <span className="font-serif italic text-[#c25b80]">
                      2023–2027
                    </span>
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#8b717c] sm:text-base">
                    Tinta catatan kita mengering di halaman ini, namun kisahnya
                    baru saja meretas babak pertamanya.
                  </p>
                  </div>
                </Reveal>

                <div className="relative">
                  <div className="absolute left-2 right-2 top-[7px] hidden h-px bg-[#d9bda9] md:block" />
                  <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
                    {TIMELINE.map((item, index) => (
                      <Reveal key={item.year} delay={index * 70}>
                        <div className="relative pt-5">
                        <span className="absolute left-0 top-0 h-3.5 w-3.5 rounded-full bg-[#c84a5b] ring-4 ring-[#e8c4c0]/60" />
                        <span className="font-serif text-lg italic text-[#c25b80]">
                          {item.year}
                        </span>
                        <h3 className="mt-1 text-sm font-semibold text-[#4a3732]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#b5766a]">
                          {item.text}
                        </p>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="mx-auto w-full max-w-[1360px] px-5 py-16 sm:px-8 lg:px-12">
              <Reveal>
                <div className="relative mx-auto max-w-3xl overflow-hidden rounded-3xl border border-white bg-white/90 p-8 text-center shadow-[0_35px_90px_-35px_rgba(90,55,40,0.55)] backdrop-blur-2xl sm:p-10">
                <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#b04350] via-[#c25b80] to-[#d9889c]" />
                <span className="pointer-events-none absolute -bottom-10 -right-2 select-none font-mincho text-[7rem] leading-none text-[#c84a5b]/10">
                  桜
                </span>
                <span className="material-symbols-outlined mb-4 block text-4xl text-[#d9a0a8]">
                  format_quote
                </span>
                <p className="relative font-serif text-xl italic leading-relaxed text-[#7b4d60] sm:text-2xl">
                  {quoteStudent.quote}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  <span className="h-px w-6 bg-[#d9bda9]" />
                  <span className="text-sm font-semibold text-[#b04350]">
                    {quoteStudent.name}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#a88895]">
                    • {quoteStudent.classGroup} • Teknik Informatika UNINDRA
                  </span>
                  </div>
                </div>
              </Reveal>
            </section>

            <MarqueeStrip
              items={[
                "桜の記憶 — MEMORIES OF SAKURA",
                "SATU MOMEN, SERIBU CERITA",
                "KELAS R71 • 2023–2027",
                "KENANGAN ABADI ANGKATAN",
              ]}
              className="border-y border-[#e8d8c8] bg-white/45 py-3.5"
            />

            <section className="mx-auto w-full max-w-[1360px] px-5 pb-16 pt-10 sm:px-8 lg:px-12">
              <Reveal>
                <div className="relative overflow-hidden rounded-3xl border border-[#e8c4c0]/80 bg-gradient-to-r from-[#b04350] via-[#c25b80] to-[#d2727c] p-8 shadow-[0_24px_60px_-24px_rgba(176,67,80,0.65)] sm:p-10">
                <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/15 blur-3xl" />
                <div className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-sm bg-white/15 font-mincho text-sm font-bold text-white">
                  桜
                </div>

                <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                  <div className="max-w-xl">
                    <h2 className="text-2xl font-bold tracking-tight text-white">
                      Jangan biarkan halaman kenanganmu kosong
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-white/85 sm:text-base">
                      Tinggalkan tanda tangan digital dan pesan hangat untuk
                      kawan seangkatanmu hari ini.
                    </p>
                  </div>
                  <Link
                    href="/tanda-tangan"
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#b04350] shadow-[0_10px_25px_-10px_rgba(0,0,0,0.35)] transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                  >
                    Tandatangani Kenangan
                    <span className="material-symbols-outlined text-[18px]">
                      draw
                    </span>
                    </Link>
                  </div>
                </div>
              </Reveal>
            </section>
          </div>
        </main>

        <SiteFooter theme="paper" />
      </div>
    </div>
  );
}
