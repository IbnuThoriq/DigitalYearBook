"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type {
  AlbumDetailData,
  AlbumSummary,
} from "@/lib/yearbook";
import Reveal from "@/components/Reveal";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from "motion/react";

type AlbumDetailProps = {
  album: AlbumDetailData;
  related: AlbumSummary[];
  newer: { id: string; title: string } | null;
  older: { id: string; title: string } | null;
};

export default function AlbumDetail({
  album,
  related,
  newer,
  older,
}: AlbumDetailProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const coverRef = useRef<HTMLElement>(null);
  const { scrollYProgress: coverProgress } = useScroll({
    target: coverRef,
    offset: ["start start", "end start"],
  });
  const coverY = useTransform(coverProgress, [0, 1], [0, 48]);

  const contributors = album.contributors;

  const isLightboxOpen = activeIndex !== null;
  const activePhoto = activeIndex !== null ? album.photos[activeIndex] : null;

  useEffect(() => {
    if (!isLightboxOpen) return;

    const previousOverflow = document.body.style.overflow;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveIndex(null);
      }
      if (event.key === "ArrowRight") {
        setActiveIndex((current) =>
          current !== null
            ? (current + 1) % album.photos.length
            : current,
        );
      }
      if (event.key === "ArrowLeft") {
        setActiveIndex((current) =>
          current !== null
            ? (current - 1 + album.photos.length) % album.photos.length
            : current,
        );
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [isLightboxOpen, album.photos.length]);

  const metadata = [
    { icon: "calendar_month", label: "Tanggal", value: album.date },
    { icon: "location_on", label: "Lokasi", value: album.location },
    { icon: "category", label: "Kategori", value: album.category },
    {
      icon: "photo_library",
      label: "Dokumentasi",
      value: `${album.photoCount} foto`,
    },
  ];

  return (
    <>
      <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 pt-8">
          <Link
            href="/album"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e8c4c0] bg-white/70 px-3.5 py-2 text-xs font-semibold text-[#8a746c] transition-colors hover:border-[#c84a5b]/40 hover:bg-white hover:text-[#b04350]"
          >
            <span className="material-symbols-outlined text-lg">
              arrow_back
            </span>
            Semua Album
          </Link>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b5766a]">
            Album Kenangan • {album.category}
          </p>
        </div>

        <section
          ref={coverRef}
          className="relative overflow-hidden rounded-[28px] border border-[#e6d4c4] shadow-[0_35px_90px_-35px_rgba(90,55,40,0.55)]"
        >
          <div className="relative aspect-[4/3] sm:aspect-[16/8] lg:aspect-[21/9]">
            <motion.div
              style={{ y: coverY, scale: 1.12 }}
              className="absolute inset-0"
            >
              <Image
                src={album.cover}
                alt={album.title}
                fill
                priority
                sizes="(min-width: 1024px) 1360px, 100vw"
                className="object-cover"
              />
            </motion.div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#2c1a1d]/90 via-[#2c1a1d]/35 to-transparent" />
            <span className="tape absolute -top-1 left-1/2 z-10 h-6 w-24 -translate-x-1/2 -rotate-2 rounded-sm" />

            <div className="absolute right-4 top-4 flex items-center gap-2 sm:right-6 sm:top-6">
              <span className="rounded-full border border-white/50 bg-white/85 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#b04350] backdrop-blur-md">
                {album.category}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#2c1a1d]/55 px-3 py-1 text-[9px] font-semibold text-white/85 backdrop-blur-md">
                <span className="material-symbols-outlined text-[12px]">
                  photo_library
                </span>
                {album.photoCount} foto
              </span>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8">
              <p className="font-mincho text-sm tracking-[0.25em] text-pink-100/85">
                {album.jp}
              </p>
              <h1 className="mt-1.5 max-w-3xl text-balance font-mincho text-3xl font-bold leading-tight text-white sm:text-5xl">
                {album.title}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-white/80 sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base text-pink-200">
                    calendar_month
                  </span>
                  {album.date}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base text-pink-200">
                    location_on
                  </span>
                  {album.location}
                </span>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {metadata.map((item, index) => (
            <Reveal key={item.label} className="h-full" delay={index * 70}>
              <div className="h-full rounded-2xl border border-[#e8d8c8] bg-[#fdf6ec]/90 px-4 py-3.5">
              <span className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#a88895]">
                <span className="material-symbols-outlined text-[14px] text-[#c84a5b]">
                  {item.icon}
                </span>
                {item.label}
              </span>
              <p className="mt-1 truncate text-sm font-semibold text-[#4a3732]">
                {item.value}
              </p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <section
            aria-labelledby="deskripsi-album"
            className="lg:col-span-7"
          >
            <h2
              id="deskripsi-album"
              className="font-mincho text-2xl font-bold text-[#4a3732]"
            >
              Tentang Kegiatan Ini
            </h2>
            <div className="animate-line mt-3 h-px w-12 bg-[#c84a5b]/70" />
            <p className="mt-4 text-[15px] leading-8 text-[#7b646e]">
              {album.description}
            </p>

            {contributors.length ? (
              <div className="mt-8">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#b06a6e]">
                  <span className="material-symbols-outlined text-base text-[#c84a5b]">
                    camera_alt
                  </span>
                  Kontributor Dokumentasi
                </h3>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {contributors.map(
                    (student, index) =>
                      student && (
                        <li key={student.id}>
                          <Reveal className="h-full" delay={(index % 2) * 70}>
                            <Link
                              href={`/profil/${student.nisn}`}
                              className="card-lift group flex h-full items-center gap-3 rounded-2xl border border-[#e8d8c8] bg-white/60 px-4 py-3 transition-colors hover:border-[#c84a5b]/35 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84a5b]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#fdf6ec]"
                            >
                            <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full ring-2 ring-[#f9e5e2]">
                              <Image
                                src={student.image}
                                alt={student.name}
                                fill
                                sizes="44px"
                                className="object-cover"
                                style={{
                                  objectPosition: `50% ${student.avatarPosY ?? 50}%`,
                                }}
                              />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-bold text-[#4a3732] group-hover:text-[#b04350]">
                                {student.name}
                              </span>
                              <span className="block text-[11px] text-[#a88895]">
                                {student.classGroup} • {student.role}
                              </span>
                            </span>
                            <span className="material-symbols-outlined text-base text-[#c9aa96] transition-transform group-hover:translate-x-0.5 group-hover:text-[#b04350]">
                              arrow_forward
                            </span>
                            </Link>
                          </Reveal>
                        </li>
                      ),
                  )}
                </ul>
                <p className="mt-3 text-[11px] text-[#b5766a]">
                  Difoto oleh panitia & kontributor angkatan.
                </p>
              </div>
            ) : null}
          </section>

          <section
            aria-labelledby="galeri-album"
            className="lg:col-span-5"
          >
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2
                  id="galeri-album"
                  className="font-mincho text-2xl font-bold text-[#4a3732]"
                >
                  Galeri Foto
                </h2>
                <div className="animate-line mt-3 h-px w-12 bg-[#c84a5b]/70" />
              </div>
              <p className="text-[11px] font-medium text-[#9d867d]">
                Menampilkan {album.photos.length} dari {album.photoCount}{" "}
                foto
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {album.photos.map((photo, index) => (
                <Reveal key={`${photo.src}-${index}`} delay={(index % 4) * 70}>
                  <button
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Perbesar foto: ${photo.caption}`}
                    className="card-lift group relative block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-2xl border border-[#e8d8c8] text-left shadow-[0_14px_35px_-22px_rgba(90,55,40,0.55)] transition-colors hover:border-[#c84a5b]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84a5b]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#fdf6ec]"
                  >
                  <Image
                    src={photo.src}
                    alt={photo.caption}
                    fill
                    sizes="(min-width: 1024px) 20vw, (min-width: 640px) 25vw, 50vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-[#2c1a1d]/80 via-transparent to-transparent opacity-90" />
                  <span className="absolute bottom-2 left-2 right-2 flex items-end justify-between gap-2">
                    <span className="line-clamp-2 text-[11px] font-medium leading-snug text-white">
                      {photo.caption}
                    </span>
                    <span className="material-symbols-outlined shrink-0 text-base text-white/85">
                      zoom_in
                    </span>
                    </span>
                  </button>
                </Reveal>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-[#b5766a]">
              Klik foto untuk memperbesar. Gunakan tombol panah atau kunci
              kiri/kanan di keyboard untuk berpindah.
            </p>
          </section>
        </div>

        {(older || newer) && (
          <Reveal>
            <nav
            aria-label="Navigasi album lain"
            className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {older ? (
              <Link
                href={`/album/${older.id}`}
                className="group flex items-center gap-3 rounded-2xl border border-[#e8d8c8] bg-white/60 px-5 py-4 transition-colors hover:border-[#c84a5b]/35 hover:bg-white"
              >
                <span className="material-symbols-outlined text-xl text-[#c84a5b] transition-transform group-hover:-translate-x-0.5">
                  arrow_back
                </span>
                <span className="min-w-0">
                  <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-[#a88895]">
                    Album sebelumnya
                  </span>
                  <span className="block truncate text-sm font-bold text-[#4a3732] group-hover:text-[#b04350]">
                    {older.title}
                  </span>
                </span>
              </Link>
            ) : (
              <span aria-hidden="true" className="hidden sm:block" />
            )}
            {newer ? (
              <Link
                href={`/album/${newer.id}`}
                className="group flex items-center justify-end gap-3 rounded-2xl border border-[#e8d8c8] bg-white/60 px-5 py-4 text-right transition-colors hover:border-[#c84a5b]/35 hover:bg-white"
              >
                <span className="min-w-0">
                  <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-[#a88895]">
                    Album berikutnya
                  </span>
                  <span className="block truncate text-sm font-bold text-[#4a3732] group-hover:text-[#b04350]">
                    {newer.title}
                  </span>
                </span>
                <span className="material-symbols-outlined text-xl text-[#c84a5b] transition-transform group-hover:translate-x-0.5">
                  arrow_forward
                </span>
              </Link>
            ) : null}
            </nav>
          </Reveal>
        )}

        {related.length ? (
          <section aria-labelledby="album-terkait" className="mt-14 pb-16">
            <Reveal>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#e8c4c0] bg-white/80 px-3 py-1 text-[#b04350]">
                  <span className="material-symbols-outlined text-[14px]">
                    collections_bookmark
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                    Lanjutkan Kenangan
                  </span>
                </div>
                <h2
                  id="album-terkait"
                  className="text-2xl font-bold tracking-tight text-[#4a3732] sm:text-3xl"
                >
                  Album{" "}
                  <span className="font-serif italic text-[#c25b80]">
                    Terkait
                  </span>
                </h2>
              </div>
              <Link
                href="/album"
                className="group inline-flex items-center gap-1.5 text-xs font-bold text-[#b04350] hover:underline"
              >
                Lihat semua album
                  <span className="material-symbols-outlined text-base transition-transform group-hover:translate-x-0.5">
                    arrow_forward
                  </span>
                </Link>
                </div>
            </Reveal>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item, index) => (
                <Reveal key={item.id} className="h-full" delay={(index % 3) * 70}>
                  <Link
                    href={`/album/${item.id}`}
                    aria-label={`Buka album ${item.title}`}
                    className="card-lift group relative block h-full overflow-hidden rounded-2xl border border-[#e8d8c8] bg-[#fdf6ec]/90 shadow-[0_18px_45px_-28px_rgba(90,55,40,0.55)] hover:border-[#c84a5b]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84a5b]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#fdf6ec]"
                  >
                  <span className="relative block aspect-[16/9] overflow-hidden">
                    <Image
                      src={item.cover}
                      alt={item.title}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-[#2c1a1d]/70 via-transparent to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full border border-white/50 bg-white/85 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#b04350] backdrop-blur-md">
                      {item.category}
                    </span>
                    <span className="absolute bottom-3 left-3 font-mincho text-sm tracking-[0.2em] text-pink-100/90">
                      {item.jp}
                    </span>
                  </span>
                  <span className="block p-5">
                    <span className="block text-[10px] font-medium uppercase tracking-[0.12em] text-[#a88895]">
                      {item.date} • {item.location}
                    </span>
                    <span className="mt-1.5 block font-mincho text-lg font-bold leading-snug text-[#4a3732] transition-colors group-hover:text-[#b04350]">
                      {item.title}
                    </span>
                    <span className="mt-2 line-clamp-2 block text-xs leading-relaxed text-[#9d867d]">
                      {item.description}
                    </span>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#b04350]">
                      Buka Album
                      <span className="material-symbols-outlined text-sm transition-transform duration-300 group-hover:translate-x-0.5">
                        arrow_forward
                      </span>
                    </span>
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </section>
        ) : (
          <div className="pb-16" />
        )}
      </div>

      <AnimatePresence initial={false}>
        {activePhoto && activeIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.caption}
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
        >
          <motion.button
            type="button"
            aria-label="Tutup foto"
            onClick={() => setActiveIndex(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 cursor-default bg-[#1a1014]/85 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: "spring", stiffness: 240, damping: 24 }}
            className="relative flex w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#1c1216] text-white shadow-[0_40px_120px_-30px_rgba(0,0,0,0.85)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-pink-200/60">
                  {album.title}
                </p>
                <h2 className="mt-0.5 truncate font-mincho text-base font-bold sm:text-lg">
                  {activePhoto.caption}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Tutup"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/70 transition-colors hover:bg-white/15 hover:text-white"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            <div className="relative bg-black/55">
              <div className="relative mx-auto h-[48vh] w-full max-w-3xl sm:h-[56vh]">
                <Image
                  key={activePhoto.src}
                  src={activePhoto.src}
                  alt={activePhoto.caption}
                  fill
                  sizes="90vw"
                  className="object-contain"
                />
              </div>
              <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/45 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white/80 backdrop-blur-md">
                {activeIndex + 1} / {album.photos.length}
              </span>
              {album.photos.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex - 1 + album.photos.length) %
                          album.photos.length,
                      )
                    }
                    aria-label="Foto sebelumnya"
                    className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/45 text-white/80 backdrop-blur-md transition-colors hover:bg-[#b04350] hover:text-white sm:left-4"
                  >
                    <span className="material-symbols-outlined">
                      chevron_left
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex + 1) % album.photos.length,
                      )
                    }
                    aria-label="Foto berikutnya"
                    className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/45 text-white/80 backdrop-blur-md transition-colors hover:bg-[#b04350] hover:text-white sm:right-4"
                  >
                    <span className="material-symbols-outlined">
                      chevron_right
                    </span>
                  </button>
                </>
              ) : null}
            </div>

            {album.photos.length > 1 ? (
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-t border-white/10 px-5 py-4 sm:px-6">
                {album.photos.map((photo, index) => (
                  <button
                    key={`${photo.src}-${index}`}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Lihat foto ${index + 1}`}
                    aria-current={index === activeIndex}
                    className={`relative h-11 w-14 shrink-0 cursor-pointer overflow-hidden rounded-md border transition-all ${
                      index === activeIndex
                        ? "border-pink-300 ring-2 ring-pink-300/30"
                        : "border-white/15 opacity-55 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={photo.src}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
