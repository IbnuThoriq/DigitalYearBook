"use client";

import { useState } from "react";
import Image from "next/image";
import { useCurtainNavigate } from "@/components/PageCurtain";
import Reveal from "@/components/Reveal";
import type { StudentSummary } from "@/lib/yearbook";

export default function ProfilExplorer({
  students: STUDENTS_DATA,
  verifiedPercent: verifiedPercentProp,
}: {
  students: StudentSummary[];
  verifiedPercent?: number;
}) {
  const navigate = useCurtainNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMajor, setSelectedMajor] = useState("all");
  const [sortBy, setSortBy] = useState("Nama (A — Z)");

  const filteredStudents = STUDENTS_DATA.filter((student) => {
    const matchesSearch =
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.nisn.includes(searchQuery) ||
      student.quote.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesMajor =
      selectedMajor === "all" || student.major === selectedMajor;

    return matchesSearch && matchesMajor;
  });

  const sortedStudents = [...filteredStudents].sort((a, b) => {
    switch (sortBy) {
      case "Nama (Z — A)":
        return b.name.localeCompare(a.name);
      case "Kelas (Terbaru)":
        return a.classGroup.localeCompare(b.classGroup);
      case "NPM (Urutan)":
        return a.nisn.localeCompare(b.nisn);
      default:
        return a.name.localeCompare(b.name);
    }
  });

  const totalStudents = STUDENTS_DATA.length;
  const verifiedPercent =
    verifiedPercentProp ??
    (totalStudents
      ? Math.round(
          (STUDENTS_DATA.filter(
            (student) => student.verification === "verified",
          ).length /
            totalStudents) *
            100,
        )
      : 0);
  const majorOptions = [
    { key: "all", label: "Semua Jurusan", count: String(totalStudents) },
    ...Array.from(new Set(STUDENTS_DATA.map((student) => student.major))).map(
      (major) => ({
        key: major,
        label: major,
        count: String(
          STUDENTS_DATA.filter((student) => student.major === major).length,
        ),
      }),
    ),
  ];

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute -right-20 top-0 h-80 w-80 rounded-full bg-rose-400/15 blur-[100px]" />

      <div className="relative z-10 mx-auto w-full max-w-[1360px] px-5 py-12 sm:px-8 lg:px-12">
        <div
          className="animate-rise mb-10 flex flex-col justify-between gap-8 md:flex-row md:items-end"
          style={{ animationDelay: "0.05s" }}
        >
          <div className="min-w-0 max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-rose-300/25 bg-rose-300/10 px-3 py-1 text-rose-100">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-300" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                Katalog Kelas R71
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Jelajahi &amp; Cari Profil{" "}
              <span className="block font-serif italic text-rose-200 sm:mt-0 sm:inline">
                Mahasiswa.
              </span>
            </h1>
            <div className="mt-4 flex items-center gap-3">
              <div className="animate-line h-px w-10 bg-rose-300/70" />
              <p className="font-jp text-xs tracking-[0.25em] text-rose-200/60">
                夕暮れの記憶 — SENJA KENANGAN
              </p>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-white/55 sm:text-base">
              Temukan rekan sekelas, kutipan kelulusan, dan kenangan bersama
              dalam lembar abadi.
            </p>
          </div>

          <div className="flex items-center gap-5 self-start rounded-2xl border border-white/10 bg-white/[0.05] px-5 py-3.5 shadow-lg backdrop-blur-md md:self-end">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-[0.18em] text-white/35">
                Total Mahasiswa
              </span>
              <span className="text-xl font-bold leading-tight text-rose-200">
                {totalStudents}
              </span>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-[0.18em] text-white/35">
                Terkonfirmasi
              </span>
              <span className="text-xl font-bold leading-tight text-pink-200">
                {verifiedPercent}%
              </span>
            </div>
          </div>
        </div>

        <div
          className="animate-rise mb-10 min-w-0 rounded-3xl border border-rose-200/15 bg-[#2c151f]/60 p-5 shadow-[0_25px_70px_-35px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:p-6"
          style={{ animationDelay: "0.15s" }}
        >
          <div className="flex min-w-0 flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-rose-200/50">
                <span className="material-symbols-outlined">search</span>
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari berdasarkan nama, NPM, atau kutipan kelulusan..."
                className="w-full rounded-xl border border-white/10 bg-[#1d0f16]/75 py-3.5 pl-11 pr-10 text-sm text-white outline-none transition-all placeholder:text-white/25 focus:border-rose-300/50 focus:bg-[#1d0f16] focus:ring-4 focus:ring-rose-300/10"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Hapus pencarian"
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-white/35 transition hover:text-rose-200"
                >
                  <span className="material-symbols-outlined text-sm">
                    close
                  </span>
                </button>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <span className="hidden text-xs text-white/40 sm:inline">
                Urutkan:
              </span>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="cursor-pointer appearance-none rounded-xl border border-white/10 bg-[#1d0f16]/75 py-3 pl-4 pr-9 text-xs font-semibold text-white shadow-sm outline-none transition-colors focus:border-rose-300/50"
                >
                  <option className="bg-[#2c151f]">Nama (A — Z)</option>
                  <option className="bg-[#2c151f]">Nama (Z — A)</option>
                  <option className="bg-[#2c151f]">Kelas (Terbaru)</option>
                  <option className="bg-[#2c151f]">NPM (Urutan)</option>
                </select>
                <span className="material-symbols-outlined pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-sm text-white/35">
                  expand_more
                </span>
              </div>
            </div>
          </div>

          <div className="no-scrollbar mt-4 flex items-center gap-2 overflow-x-auto border-t border-white/10 pt-4">
            {majorOptions.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => setSelectedMajor(chip.key)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-xs transition-all ${
                  selectedMajor === chip.key
                    ? "border-rose-300/35 bg-rose-300/15 font-semibold text-rose-100"
                    : "border-white/10 bg-white/[0.04] text-white/55 hover:bg-white/[0.08] hover:text-white/80"
                }`}
              >
                {chip.label}
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] ${
                    selectedMajor === chip.key
                      ? "bg-rose-300/20 text-rose-100"
                      : "bg-white/10 text-white/40"
                  }`}
                >
                  {chip.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6 flex items-center justify-between gap-4 text-xs text-white/45">
          <span>
            Menampilkan{" "}
            <strong className="font-semibold text-white/85">
              {filteredStudents.length}
            </strong>{" "}
            profil alumni
          </span>
          <div className="hidden items-center gap-1.5 text-rose-200/70 sm:flex">
            <span className="material-symbols-outlined text-sm">verified</span>
            Data terverifikasi oleh Panitia Buku Tahunan
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sortedStudents.map((student, index) => (
            <Reveal
              key={student.id}
              className="h-full"
              delay={(index % 3) * 70}
              layout
            >
              <article className="card-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-rose-200/15 bg-[#2c151f]/55 p-6 backdrop-blur-md hover:border-rose-200/35 hover:bg-[#381c28]/65 hover:shadow-[0_24px_55px_-24px_rgba(0,0,0,0.8)]">
              <div className="pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-pink-400/15 blur-xl transition-transform duration-500 group-hover:scale-150" />

              <div className="relative">
                <div className="mb-4 flex items-start justify-between gap-4">
                  <div className="relative shrink-0">
                    <div className="rounded-full bg-gradient-to-tr from-rose-400 via-pink-300 to-rose-200 p-1 shadow-md transition-transform duration-300 group-hover:rotate-6">
                      <Image
                        alt={student.name}
                        width={80}
                        height={80}
                        className="h-20 w-20 rounded-full object-cover"
                        src={student.image}
                        style={{
                          objectPosition: `50% ${student.avatarPosY ?? 50}%`,
                        }}
                      />
                    </div>
                    <span className="absolute bottom-0 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#1d0f16] text-pink-200 shadow-sm">
                      <span className="material-symbols-outlined text-xs">
                        local_florist
                      </span>
                    </span>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <span className="rounded-full border border-rose-200/25 bg-rose-300/10 px-2.5 py-0.5 text-[10px] font-semibold text-rose-100">
                      {student.classGroup}
                    </span>
                    <span className="text-[10px] font-medium tracking-wide text-pink-200/50">
                      NPM {student.nisn}
                    </span>
                  </div>
                </div>

                <div className="mb-4">
                  <h2 className="text-lg font-semibold text-white transition-colors group-hover:text-rose-200">
                    {student.name}
                  </h2>
                  <p className="mt-0.5 text-[10px] uppercase tracking-wider text-white/35">
                    {student.role}
                  </p>
                </div>

                <div className="relative mb-6 rounded-xl border border-white/5 bg-[#1d0f16]/60 p-4">
                  <span className="material-symbols-outlined absolute right-3 top-2 text-lg text-rose-200/20">
                    format_quote
                  </span>
                  <p className="pr-4 text-sm italic leading-relaxed text-white/65">
                    {student.quote}
                  </p>
                </div>
              </div>

              <div className="relative flex items-center justify-between gap-2 border-t border-white/10 pt-4">
                <div className="flex items-center gap-2">
                  <a
                    href={student.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram"
                    title="Instagram"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/40 transition-colors hover:border-rose-200/30 hover:bg-rose-300/10 hover:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#170d16]"
                  >
                    <span className="material-symbols-outlined text-base">
                      photo_camera
                    </span>
                  </a>
                  <a
                    href={student.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Portofolio"
                    title="Portofolio"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/40 transition-colors hover:border-rose-200/30 hover:bg-rose-300/10 hover:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#170d16]"
                  >
                    <span className="material-symbols-outlined text-base">
                      alternate_email
                    </span>
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/profil/${student.nisn}`)}
                  className="shine-btn group/btn inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#b04350] to-[#d2727c] px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_8px_20px_-10px_rgba(176,67,80,0.9)] transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#170d16]"
                >
                  Lihat Profil
                  <span className="material-symbols-outlined text-sm transition-transform duration-300 group-hover/btn:translate-x-0.5">
                    arrow_forward
                  </span>
                </button>
              </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
