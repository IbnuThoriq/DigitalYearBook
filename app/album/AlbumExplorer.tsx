"use client";

import { useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import type {
  AlbumCategory,
  AlbumSummary as Album,
  StudentSummary as Student,
} from "@/lib/yearbook";

type SortKey = "newest" | "oldest" | "name" | "photos";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "newest", label: "Terbaru" },
  { key: "oldest", label: "Terlama" },
  { key: "name", label: "Nama (A — Z)" },
  { key: "photos", label: "Foto Terbanyak" },
];

function ContributorStack({
  ids,
  studentsById,
  ring = "ring-[#fdf6ec]",
}: {
  ids: string[];
  studentsById: Map<string, Student>;
  ring?: string;
}) {
  const members = ids
    .map((id) => studentsById.get(id))
    .filter((student): student is Student => Boolean(student));

  return (
    <div className="flex -space-x-2">
      {members.slice(0, 4).map((member) => (
        <span
          key={member.id}
          className={`relative h-7 w-7 overflow-hidden rounded-full ring-2 ${ring}`}
        >
          <Image
            src={member.image}
            alt={member.name}
            fill
            sizes="28px"
            className="object-cover"
          />
        </span>
      ))}
      {members.length > 4 ? (
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-full bg-[#c84a5b] text-[9px] font-bold text-white ring-2 ${ring}`}
        >
          +{members.length - 4}
        </span>
      ) : null}
    </div>
  );
}

function AlbumGridCard({
  album,
  studentsById,
}: {
  album: Album;
  studentsById: Map<string, Student>;
}) {
  return (
    <article className="card-lift group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#e8d8c8] bg-[#fdf6ec]/90 shadow-[0_18px_45px_-28px_rgba(90,55,40,0.55)] hover:border-[#c84a5b]/35">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={album.cover}
          alt={album.title}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2c1a1d]/85 via-[#2c1a1d]/10 to-transparent" />

        <span className="tape absolute -top-1 left-1/2 z-10 h-6 w-20 -translate-x-1/2 -rotate-2 rounded-sm" />

        <span className="absolute left-3 top-3 rounded-full border border-white/50 bg-white/85 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#b04350] backdrop-blur-md">
          {album.category}
        </span>
        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#2c1a1d]/55 px-2.5 py-1 text-[9px] font-semibold text-white/85 backdrop-blur-md">
          <span className="material-symbols-outlined text-[12px]">
            photo_library
          </span>
          {album.photoCount} foto
        </span>

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
          <span className="font-mincho text-sm tracking-[0.2em] text-pink-100/85">
            {album.jp}
          </span>
          <span className="text-[10px] font-medium tracking-wide text-white/75">
            {album.date}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#a88895]">
          <span className="inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[13px] text-[#c84a5b]">
              calendar_month
            </span>
            {album.date}
          </span>
          <span className="h-1 w-1 rounded-full bg-[#d9bda9]" />
          <span className="inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[13px] text-[#c84a5b]">
              location_on
            </span>
            {album.location}
          </span>
        </div>

        <h3 className="mt-2 font-mincho text-lg font-bold leading-snug text-[#4a3732] transition-colors group-hover:text-[#b04350]">
          {album.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#9d867d]">
          {album.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#ecdfd2] pt-4">
          <div className="flex items-center gap-2">
            <ContributorStack ids={album.contributorIds} studentsById={studentsById} />
            <span className="text-[10px] text-[#a88895]">
              {album.contributorIds.length} kontributor
            </span>
          </div>
          <Link
            href={`/album/${album.id}`}
            aria-label={`Buka album ${album.title}`}
            className="shine-btn group/btn inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#b04350] to-[#d2727c] px-3.5 py-1.5 text-xs font-bold text-white shadow-[0_8px_20px_-10px_rgba(176,67,80,0.8)] transition-all hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84a5b]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#fdf6ec]"
          >
            Buka Album
            <span className="material-symbols-outlined text-sm transition-transform duration-300 group-hover/btn:translate-x-0.5">
              arrow_forward
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}

function AlbumListCard({
  album,
  studentsById,
}: {
  album: Album;
  studentsById: Map<string, Student>;
}) {
  return (
    <article className="card-lift group flex flex-col overflow-hidden rounded-2xl border border-[#e8d8c8] bg-[#fdf6ec]/90 shadow-[0_18px_45px_-28px_rgba(90,55,40,0.55)] hover:border-[#c84a5b]/35 sm:flex-row">
      <div className="relative h-48 w-full shrink-0 overflow-hidden sm:h-auto sm:w-64">
        <Image
          src={album.cover}
          alt={album.title}
          fill
          sizes="(min-width: 640px) 16rem, 100vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2c1a1d]/70 via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:to-[#2c1a1d]/25" />
        <span className="absolute left-3 top-3 rounded-full border border-white/50 bg-white/85 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#b04350] backdrop-blur-md">
          {album.category}
        </span>
        <span className="absolute bottom-3 left-3 font-mincho text-sm tracking-[0.2em] text-pink-100/90">
          {album.jp}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#a88895]">
          <span className="inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[13px] text-[#c84a5b]">
              calendar_month
            </span>
            {album.date}
          </span>
          <span className="h-1 w-1 rounded-full bg-[#d9bda9]" />
          <span className="inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[13px] text-[#c84a5b]">
              location_on
            </span>
            {album.location}
          </span>
          <span className="h-1 w-1 rounded-full bg-[#d9bda9]" />
          <span>{album.photoCount} foto</span>
        </div>

        <h3 className="mt-2 font-mincho text-xl font-bold leading-snug text-[#4a3732] transition-colors group-hover:text-[#b04350]">
          {album.title}
        </h3>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#9d867d]">
          {album.description}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#ecdfd2] pt-4">
          <div className="flex items-center gap-2">
            <ContributorStack ids={album.contributorIds} studentsById={studentsById} />
            <span className="text-[10px] text-[#a88895]">
              {album.contributorIds.length} kontributor
            </span>
          </div>
          <Link
            href={`/album/${album.id}`}
            aria-label={`Buka album ${album.title}`}
            className="shine-btn group/btn inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#b04350] to-[#d2727c] px-4 py-2 text-xs font-bold text-white shadow-[0_8px_20px_-10px_rgba(176,67,80,0.8)] transition-all hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84a5b]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#fdf6ec]"
          >
            Buka Album
            <span className="material-symbols-outlined text-sm transition-transform duration-300 group-hover/btn:translate-x-0.5">
              arrow_forward
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function AlbumExplorer({
  albums,
  students,
  albumCategories,
}: {
  albums: Album[];
  students: Student[];
  albumCategories: string[];
}) {
  const categoryFilters: ("all" | AlbumCategory)[] = [
    "all",
    ...(albumCategories as AlbumCategory[]),
  ];
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | AlbumCategory>("all");
  const [sort, setSort] = useState<SortKey>("newest");
  const [view, setView] = useState<"grid" | "list">("grid");

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const polaroidY = useTransform(scrollYProgress, [0, 1], [0, 56]);

  const studentsById = useMemo(
    () => new Map(students.map((student) => [student.id, student])),
    [students],
  );
  const totalPhotos = albums.reduce((sum, album) => sum + album.photoCount, 0);

  const featured = albums.find((album) => album.featured) ?? albums[0];

  const filteredAlbums = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const result = albums.filter((album) => {
      const matchesQuery =
        !needle ||
        [
          album.title,
          album.jp,
          album.category,
          album.location,
          album.description,
        ].some((value) => value.toLowerCase().includes(needle));
      const matchesCategory =
        category === "all" || album.category === category;

      return matchesQuery && matchesCategory;
    });

    return result.sort((a, b) => {
      switch (sort) {
        case "oldest":
          return a.dateISO.localeCompare(b.dateISO);
        case "name":
          return a.title.localeCompare(b.title);
        case "photos":
          return b.photoCount - a.photoCount;
        default:
          return b.dateISO.localeCompare(a.dateISO);
      }
    });
  }, [albums, query, category, sort]);

  const resetFilters = () => {
    setQuery("");
    setCategory("all");
    setSort("newest");
  };

  return (
    <>
      <section ref={heroRef} className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#f4d9c4]/50 blur-[100px]" />
        <div className="pointer-events-none absolute -right-20 top-32 h-80 w-80 rounded-full bg-[#eec9d4]/45 blur-[110px]" />

        <div className="relative z-10 mx-auto grid w-full max-w-[1360px] grid-cols-1 items-center gap-14 px-5 pb-20 pt-12 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12 lg:pb-24 lg:pt-16">
          <div className="relative flex min-w-0 flex-col lg:col-span-7">
            <span
              aria-hidden="true"
              className="vertical-jp font-mincho pointer-events-none absolute right-6 top-10 hidden text-2xl tracking-[0.5em] text-[#c84a5b]/20 xl:block"
            >
              思い出のアルバム
            </span>

            <div
              className="animate-rise mb-6 flex flex-wrap items-center gap-3"
              style={{ animationDelay: "0.05s" }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-[#e8c4c0] bg-white/75 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#b04350] shadow-sm backdrop-blur-md">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#c84a5b]" />
                Arsip Kegiatan Kelas R71
              </span>
              <span className="h-px w-8 bg-[#d9bda9]" />
              <span className="font-jp text-xs tracking-widest text-[#b5766a]">
                令和七年度
              </span>
            </div>

            <h1
              className="animate-rise text-balance text-3xl font-bold leading-[1.08] tracking-tight text-[#4a3732] sm:text-5xl lg:text-6xl"
              style={{ animationDelay: "0.12s" }}
            >
              Album &amp;{" "}
              <span className="font-serif italic text-[#c25b80]">
                Kegiatan.
              </span>
            </h1>

            <div
              className="animate-rise mt-5 flex items-center gap-4"
              style={{ animationDelay: "0.18s" }}
            >
              <div className="animate-line h-px w-12 bg-[#c84a5b]/70" />
              <p className="text-xs font-medium tracking-[0.22em] text-[#b06a6e] sm:text-sm">
                思い出 — SATU MOMEN, SERIBU CERITA
              </p>
            </div>

            <p
              className="animate-rise mt-5 max-w-xl text-sm leading-8 text-[#7b646e] sm:text-base"
              style={{ animationDelay: "0.24s" }}
            >
              Setiap kegiatan meninggalkan jejak. Dari malam keakraban di
              Puncak dan Cisarua, bakar-bakar di Cibubur, sampai foto bersama
              Ibu Dosen — seluruh dokumentasi Kelas R71 tersusun rapi dalam
              album digital yang bisa kaubuka kapan saja.
            </p>

            <div
              className="animate-rise mt-8 flex flex-wrap items-center gap-3"
              style={{ animationDelay: "0.3s" }}
            >
              <a
                href="#album-grid"
                className="shine-btn group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-6 py-3.5 text-sm font-bold tracking-wide text-white shadow-[0_12px_28px_-12px_rgba(176,67,80,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-12px_rgba(176,67,80,0.85)] active:scale-[0.98]"
              >
                <span className="relative z-10">Jelajahi Album</span>
                <span className="material-symbols-outlined relative z-10 text-lg transition-transform duration-300 group-hover:translate-x-1">
                  arrow_forward
                </span>
              </a>
              <a
                href="#kelola-album"
                className="inline-flex items-center gap-2 rounded-xl border border-white bg-white/80 px-6 py-3.5 text-sm font-semibold text-[#7b4d47] shadow-[0_10px_30px_-18px_rgba(90,50,70,0.5)] backdrop-blur-md transition-colors hover:bg-white"
              >
                <span className="material-symbols-outlined text-lg text-[#c84a5b]">
                  add_photo_alternate
                </span>
                Unggah Momen
              </a>
            </div>

            <div
              className="animate-rise mt-10 grid max-w-lg grid-cols-3 gap-3"
              style={{ animationDelay: "0.36s" }}
            >
              {[
                {
                  icon: "photo_library",
                  value: String(albums.length),
                  label: "Album",
                },
                {
                  icon: "collections",
                  value: totalPhotos.toLocaleString("id-ID"),
                  label: "Foto Terarsip",
                },
                {
                  icon: "groups",
                  value: String(
                    new Set(albums.flatMap((album) => album.contributorIds)).size,
                  ),
                  label: "Kontributor",
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white bg-white/70 px-3 py-3 text-center shadow-sm backdrop-blur-md sm:px-4"
                >
                  <span className="material-symbols-outlined text-lg text-[#c84a5b]">
                    {stat.icon}
                  </span>
                  <p className="mt-1 text-xl font-bold leading-none text-[#4a3732]">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#a88895]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex w-full justify-center lg:col-span-5 lg:justify-end">
            <motion.div
              style={{ y: polaroidY }}
              className="relative w-full max-w-[410px] pb-10 pl-6 pr-2 sm:pb-6"
            >
              <div
                className="animate-pop relative rotate-2 rounded-[26px] border border-white bg-white/90 p-3 shadow-[0_35px_80px_-30px_rgba(96,54,74,0.55)] backdrop-blur-xl"
                style={{ animationDelay: "0.15s" }}
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl">
                  <Image
                    src={featured.cover}
                    alt={featured.title}
                    fill
                    preload
                    sizes="(min-width: 1024px) 30vw, 90vw"
                    className="object-cover object-[center_45%]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2c1a1d]/90 via-[#2c1a1d]/15 to-transparent" />

                  <span className="absolute left-3 top-3 rounded-full border border-white/50 bg-white/85 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#b04350] backdrop-blur-md">
                    ✿ Momen Pilihan
                  </span>
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#2c1a1d]/50 px-2.5 py-1 text-[9px] font-semibold text-white/85 backdrop-blur-md">
                    <span className="material-symbols-outlined text-[12px]">
                      photo_library
                    </span>
                    {featured.photoCount} foto
                  </span>

                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="font-mincho text-sm tracking-[0.2em] text-pink-100/85">
                      {featured.jp}
                    </p>
                    <p className="mt-0.5 font-mincho text-lg font-bold leading-snug text-white">
                      {featured.title}
                    </p>
                    <p className="text-[10px] tracking-wide text-white/70">
                      {featured.location} • {featured.date}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 px-2 py-3">
                  <div className="flex items-center gap-2">
                    <ContributorStack
                      ids={featured.contributorIds}
                      studentsById={studentsById}
                      ring="ring-white"
                    />
                    <span className="text-[10px] text-[#9d867d]">
                      Album {featured.category}
                    </span>
                  </div>
                  <span className="font-mincho text-2xl text-[#d9a0a8]">
                    桜
                  </span>
                </div>
              </div>

              <div className="absolute -bottom-1 -left-1 hidden w-36 -rotate-6 sm:block">
                <span className="tape absolute -top-2 left-1/2 z-10 h-5 w-16 -translate-x-1/2 -rotate-3 rounded-sm" />
                <div className="rounded-sm bg-white p-2 shadow-[0_14px_30px_-14px_rgba(90,55,40,0.6)]">
                  <div className="relative aspect-square overflow-hidden rounded-[2px]">
                    <Image
                      src={students[0]?.image ?? "/images/japanese-school.png"}
                      alt={students[0]?.name ?? "Kelas R71"}
                      fill
                      sizes="144px"
                      className="object-cover"
                    />
                  </div>
                  <p className="mt-1.5 text-center font-mincho text-[9px] tracking-[0.16em] text-[#b5766a]">
                    {students[0]?.classGroup ?? "R71"} • 2023–2027
                  </p>
                </div>
              </div>

              <div className="animate-drift absolute -right-2 bottom-20 hidden items-center gap-2 rounded-2xl border border-white bg-white/85 px-3 py-2 shadow-[0_10px_30px_-18px_rgba(90,50,70,0.5)] backdrop-blur-md sm:flex">
                <span className="material-symbols-outlined text-base text-[#c84a5b]">
                  verified
                </span>
                <span className="text-[10px] font-semibold text-[#7b4d47]">
                  Terarsip Rapi
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1360px] px-5 pb-16 sm:px-8 lg:px-12">
        <Reveal>
          <div className="grid overflow-hidden rounded-[28px] border border-[#e6d4c4] bg-[#fdf6ec]/90 shadow-[0_30px_80px_-40px_rgba(90,55,40,0.5)] lg:grid-cols-2">
          <div className="relative min-h-[280px] overflow-hidden sm:min-h-[360px] lg:min-h-[420px]">
            <Image
              src={featured.cover}
              alt={featured.title}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2c1a1d]/80 via-[#2c1a1d]/10 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#fdf6ec]/15" />
            <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/50 bg-white/85 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-[#b04350] backdrop-blur-md">
              <span className="material-symbols-outlined text-[13px]">
                star
              </span>
              Album Pilihan
            </span>
            <span className="absolute bottom-4 left-4 font-mincho text-2xl tracking-[0.2em] text-pink-100/90">
              {featured.jp}
            </span>
          </div>

          <div className="relative flex flex-col justify-center p-7 sm:p-10">
            <span className="pointer-events-none absolute -right-2 -top-6 select-none font-mincho text-[7rem] leading-none text-[#c84a5b]/[0.06]">
              桜
            </span>

            <div className="relative">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#b5766a]">
                Sorotan Album
              </p>
              <h2 className="mt-2 font-mincho text-2xl font-bold leading-tight text-[#4a3732] sm:text-3xl">
                {featured.title}
              </h2>
              <div className="mt-3 flex items-center gap-3">
                <span className="h-px w-8 bg-[#c84a5b]/60" />
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#a88895]">
                  {featured.category} • Kelas R71
                </p>
              </div>

              <p className="mt-4 text-sm leading-7 text-[#8a746c]">
                {featured.description}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3">
                {[
                  {
                    icon: "calendar_month",
                    label: "Tanggal",
                    value: featured.date,
                  },
                  {
                    icon: "location_on",
                    label: "Lokasi",
                    value: featured.location,
                  },
                  {
                    icon: "photo_library",
                    label: "Dokumentasi",
                    value: `${featured.photoCount} foto`,
                  },
                  {
                    icon: "groups",
                    label: "Kontributor",
                    value: `${featured.contributorIds.length} orang`,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-[#e8d8c8] bg-white/55 px-3 py-2.5"
                  >
                    <span className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#a88895]">
                      <span className="material-symbols-outlined text-[13px] text-[#c84a5b]">
                        {item.icon}
                      </span>
                      {item.label}
                    </span>
                    <p className="mt-0.5 text-xs font-semibold text-[#4a3732]">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <Link
                  href={`/album/${featured.id}`}
                  aria-label={`Buka album ${featured.title}`}
                  className="shine-btn group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-5 py-3 text-xs font-bold text-white shadow-[0_10px_25px_-10px_rgba(176,67,80,0.7)] transition-all hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84a5b]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#fdf6ec]"
                >
                  Buka Album
                  <span className="material-symbols-outlined text-base transition-transform duration-300 group-hover:translate-x-0.5">
                    open_in_new
                  </span>
                </Link>
                <div className="flex items-center gap-2">
                  <ContributorStack
                    ids={featured.contributorIds}
                    studentsById={studentsById}
                    ring="ring-[#fdf6ec]"
                  />
                  <span className="text-[10px] text-[#9d867d]">
                    Difoto oleh panitia
                  </span>
                </div>
              </div>
            </div>
          </div>
          </div>
        </Reveal>
      </section>

      <section
        id="album-grid"
        className="mx-auto w-full max-w-[1360px] scroll-mt-28 px-5 pb-16 sm:px-8 lg:px-12"
      >
        <Reveal>
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#e8c4c0] bg-white/80 px-3 py-1 text-[#b04350]">
              <span className="material-symbols-outlined text-[14px]">
                collections_bookmark
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                Koleksi Album
              </span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-[#4a3732] sm:text-3xl">
              Telusuri{" "}
              <span className="font-serif italic text-[#c25b80]">
                Setiap Momen
              </span>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#8b717c] sm:text-base">
              Saring berdasarkan jenis kegiatan, cari nama album, atau urutkan
              sesuai yang paling ingin kaukenang.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#e8d8c8] bg-white/80 px-4 py-2 shadow-sm sm:self-end">
            <span className="material-symbols-outlined text-sm text-[#c84a5b]">
              photo_library
            </span>
            <span className="text-[10px] font-semibold text-[#7b4d47]">
              {albums.length} Album
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#d9a0a8]" />
            <span className="text-[10px] uppercase tracking-[0.16em] text-[#a88895]">
              {totalPhotos.toLocaleString("id-ID")} Foto
            </span>
            </div>
          </div>
        </Reveal>

        <div className="sticky top-[5.25rem] z-30 mb-8 rounded-3xl border border-[#e8d8c8] bg-[#fdf6ec]/90 p-4 shadow-[0_18px_50px_-30px_rgba(90,55,40,0.55)] backdrop-blur-xl sm:p-5">
          <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1">
              <span className="material-symbols-outlined pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-[#b5766a]">
                search
              </span>
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari album, lokasi, atau kegiatan..."
                className="w-full rounded-xl border border-[#e8d8c8] bg-white/75 py-3 pl-11 pr-10 text-sm text-[#4a3732] outline-none transition-all placeholder:text-[#c0a9a0] focus:border-[#c84a5b]/50 focus:bg-white focus:ring-4 focus:ring-[#c84a5b]/10"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Hapus pencarian"
                  className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3 text-[#b5766a] transition hover:text-[#b04350]"
                >
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <div className="relative">
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value as SortKey)}
                  aria-label="Urutkan album"
                  className="w-full cursor-pointer appearance-none rounded-xl border border-[#e8d8c8] bg-white/75 py-3 pl-4 pr-9 text-xs font-semibold text-[#4a3732] outline-none transition-colors focus:border-[#c84a5b]/50 sm:w-auto"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option
                      key={option.key}
                      value={option.key}
                      className="bg-[#fdf6ec] text-[#4a3732]"
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
                <span className="material-symbols-outlined pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-sm text-[#b5766a]">
                  expand_more
                </span>
              </div>

              <div className="flex items-center gap-1 rounded-xl border border-[#e8d8c8] bg-white/60 p-1">
                <button
                  type="button"
                  onClick={() => setView("grid")}
                  aria-pressed={view === "grid"}
                  aria-label="Tampilan grid"
                  className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors ${
                    view === "grid"
                      ? "bg-[#b04350] text-white shadow-sm"
                      : "text-[#a88895] hover:bg-white hover:text-[#b04350]"
                  }`}
                >
                  <span className="material-symbols-outlined text-lg">
                    grid_view
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setView("list")}
                  aria-pressed={view === "list"}
                  aria-label="Tampilan daftar"
                  className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors ${
                    view === "list"
                      ? "bg-[#b04350] text-white shadow-sm"
                      : "text-[#a88895] hover:bg-white hover:text-[#b04350]"
                  }`}
                >
                  <span className="material-symbols-outlined text-lg">
                    view_agenda
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="no-scrollbar mt-4 flex items-center gap-2 overflow-x-auto border-t border-[#ecdfd2] pt-4">
            {categoryFilters.map((filter) => {
              const count =
                filter === "all"
                  ? albums.length
                  : albums.filter((album) => album.category === filter).length;
              const isActive = category === filter;

              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setCategory(filter)}
                  aria-pressed={isActive}
                  className={`flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-xs transition-all ${
                    isActive
                      ? "border-[#c84a5b]/45 bg-[#b04350] font-semibold text-white shadow-sm"
                      : "border-[#e8d8c8] bg-white/60 text-[#8a746c] hover:border-[#c84a5b]/30 hover:bg-white hover:text-[#b04350]"
                  }`}
                >
                  {filter === "all" ? "Semua Kegiatan" : filter}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-[#f2e4d7] text-[#a88895]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 text-[11px] text-[#a88895]">
            <span>
              Menampilkan{" "}
              <strong className="font-semibold text-[#b04350]">
                {filteredAlbums.length}
              </strong>{" "}
              album kegiatan
            </span>
            <span className="hidden items-center gap-1.5 sm:flex">
              <span className="material-symbols-outlined text-sm text-[#c84a5b]">
                verified
              </span>
              Dikurasi oleh Panitia Buku Tahunan
            </span>
          </div>
        </div>

        {filteredAlbums.length ? (
          <AnimatePresence mode="wait" initial={false}>
            {view === "grid" ? (
              <motion.div
                key="grid"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
              >
                {filteredAlbums.map((album, index) => (
                  <Reveal key={album.id} className="h-full" delay={(index % 3) * 70} layout>
                    <AlbumGridCard album={album} studentsById={studentsById} />
                  </Reveal>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="list"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex flex-col gap-4"
              >
                {filteredAlbums.map((album, index) => (
                  <Reveal key={album.id} delay={Math.min(index, 3) * 70} layout>
                    <AlbumListCard album={album} studentsById={studentsById} />
                  </Reveal>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        ) : (
          <Reveal>
            <div className="rounded-3xl border border-dashed border-[#dcc3b0] bg-[#fdf6ec]/70 p-10 text-center sm:p-14">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#e8c4c0] bg-[#f9e5e2]">
              <span className="material-symbols-outlined text-3xl text-[#c84a5b]">
                search_off
              </span>
            </div>
            <h3 className="mt-5 font-mincho text-xl font-bold text-[#4a3732]">
              Album tidak ditemukan
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#9d867d]">
              Coba kata kunci lain atau kembalikan filter untuk melihat seluruh
              koleksi album kegiatan angkatan.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="shine-btn mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-5 py-3 text-xs font-bold text-white shadow-[0_10px_25px_-10px_rgba(176,67,80,0.65)] transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84a5b]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#fdf6ec]"
            >
              <span className="material-symbols-outlined text-base">
                restart_alt
              </span>
              Reset Filter
            </button>
            </div>
          </Reveal>
        )}
      </section>

      <section
        id="kelola-album"
        className="mx-auto w-full max-w-[1360px] scroll-mt-28 px-5 pb-16 sm:px-8 lg:px-12"
      >
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-[#e8c4c0]/80 bg-gradient-to-r from-[#b04350] via-[#c25b80] to-[#d9889c] p-8 shadow-[0_24px_60px_-24px_rgba(176,67,80,0.65)] sm:p-10">
          <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/15 blur-3xl" />
          <span className="pointer-events-none absolute -bottom-10 right-6 select-none font-mincho text-[8rem] leading-none text-white/10">
            桜
          </span>

          <div className="relative flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-white/90 backdrop-blur-md">
                <span className="material-symbols-outlined text-[13px]">
                  admin_panel_settings
                </span>
                Akses Panitia
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Kelola Album &amp; Kegiatan
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/85 sm:text-base">
                Punya dokumentasi yang belum terarsip? Unggah foto, susun album
                baru, dan jaga setiap kenangan angkatan tetap hidup dalam satu
                ruang.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-[10px] uppercase tracking-[0.14em] text-white/70">
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm">
                    verified_user
                  </span>
                  Terverifikasi
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm">
                    cloud_upload
                  </span>
                  Unggah Aman
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm">
                    lock
                  </span>
                  Khusus Panitia
                </span>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col xl:flex-row">
              <Link
                href="/admin?tab=albums"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#a4424f] shadow-[0_10px_25px_-10px_rgba(0,0,0,0.35)] transition-all hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <span className="material-symbols-outlined text-[18px]">
                  add_photo_alternate
                </span>
                Unggah Dokumentasi
              </Link>
              <Link
                href="/bantuan#album"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20"
              >
                <span className="material-symbols-outlined text-[18px]">
                  menu_book
                </span>
                Panduan Album
              </Link>
            </div>
            </div>
          </div>
        </Reveal>
      </section>

    </>
  );
}
