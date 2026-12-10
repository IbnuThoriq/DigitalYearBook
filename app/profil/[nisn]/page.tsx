import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import PageBackground from "@/components/PageBackground";
import Parallax from "@/components/Parallax";
import SiteFooter from "@/components/SiteFooter";
import { getStudentByNisn, getStudents } from "@/lib/queries";

export async function generateStaticParams() {
  const students = await getStudents();
  return students.map((student) => ({ nisn: student.nisn }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ nisn: string }>;
}): Promise<Metadata> {
  const { nisn } = await params;
  const student = await getStudentByNisn(nisn);

  if (!student) {
    return {
      title: "Profil Tidak Ditemukan | Nexorika Yearbook",
      description:
        "Profil mahasiswa yang kamu cari tidak ditemukan dalam katalog Nexorika Digital Yearbook.",
    };
  }

  return {
    title: `${student.name} | Nexorika Yearbook`,
    description: student.quote,
  };
}

function ProfileHeader({ classGroup }: { classGroup?: string }) {
  return (
    <header className="fixed left-0 right-0 top-0 z-50 border-b border-[#e8d8c8] bg-[#fdf6ec]/85 backdrop-blur-xl">
      <div className="relative mx-auto flex h-20 w-full max-w-[1360px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <Link
          href="/profil"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#e8d8c8] bg-white/70 px-3.5 py-2 text-xs font-semibold text-[#8a746c] transition-colors hover:border-[#c84a5b]/40 hover:bg-white hover:text-[#b04350]"
        >
          <span className="material-symbols-outlined text-lg">arrow_back</span>
          Katalog
        </Link>

        <div className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-2.5 sm:flex">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e8d3c3] bg-white/70">
            <span className="material-symbols-outlined text-lg text-[#c84a5b]">
              local_florist
            </span>
          </span>
          <span className="leading-tight">
            <span className="block text-xs font-semibold tracking-[0.18em] text-[#4a3732]">
              NEXORIKA
            </span>
            <span className="block text-[9px] tracking-[0.25em] text-[#b5766a]">
              DIGITAL YEARBOOK
            </span>
          </span>
        </div>

        <span className="rounded-full border border-[#e8c4c0] bg-[#f9e5e2] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#b04350]">
          {classGroup ?? "Profil"}
        </span>
      </div>
    </header>
  );
}

function SakuraDivider() {
  return (
    <div className="flex items-center gap-3" aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#e2c7b3] to-[#e2c7b3]" />
      <span className="font-mincho text-sm text-[#c84a5b]">✿</span>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#e2c7b3] to-[#e2c7b3]" />
    </div>
  );
}

function DetailProfilSkeleton() {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#fdf6ec] font-body-md text-[#4a3732]">
      <PageBackground variant="washi" />
      <div className="relative z-10 flex flex-col items-center gap-3">
        <span className="material-symbols-outlined animate-pulse text-4xl text-[#c84a5b]">
          local_florist
        </span>
        <span className="text-[10px] uppercase tracking-[0.25em] text-[#b5766a]">
          Memuat profil
        </span>
      </div>
    </div>
  );
}

async function DetailProfilContent({
  params,
}: {
  params: Promise<{ nisn: string }>;
}) {
  const { nisn } = await params;
  const student = await getStudentByNisn(nisn);

  if (!student) {
    notFound();
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#fdf6ec] font-body-md text-[#4a3732] antialiased">
      <PageBackground variant="washi" />

      <div className="relative z-10 flex min-h-screen w-full flex-col">
        <ProfileHeader classGroup={student.classGroup} />

        <main className="flex-1 px-5 pb-16 pt-28 sm:px-8 md:px-12">
          <div className="relative mx-auto max-w-3xl">
            <div className="mb-5 flex items-center justify-center gap-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#b5766a]">
              <span className="h-px w-8 bg-[#d9bda9]" />
              Album Kenangan • Halaman 07
              <span className="h-px w-8 bg-[#d9bda9]" />
            </div>

            <article className="washi-paper relative overflow-hidden rounded-[28px] border border-[#e6d4c4] p-7 shadow-[0_40px_100px_-40px_rgba(90,55,40,0.5)] sm:p-10">
              <div className="pointer-events-none absolute inset-3 rounded-[20px] border border-dashed border-[#dcc3b0]/70" />
              <div className="absolute left-0 top-0 h-1.5 w-full bg-gradient-to-r from-[#c84a5b] via-[#e0a0a8] to-transparent" />

              <div
                aria-hidden="true"
                className="animate-stamp absolute right-6 top-6 flex h-16 w-16 -rotate-12 items-center justify-center rounded-full border-2 border-[#c84a5b]/70 font-mincho text-3xl font-bold text-[#c84a5b]/80 hanko"
              >
                桜
              </div>

              <div className="relative space-y-8">
                <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
                  <Parallax className="relative shrink-0" distance={14}>
                    <div className="tape absolute -top-3 left-1/2 z-10 h-6 w-20 -translate-x-1/2 -rotate-3 rounded-sm" />
                    <div className="-rotate-2 rounded-sm bg-white p-2 shadow-[0_14px_30px_-14px_rgba(90,55,40,0.6)]">
                      <Image
                        alt={student.name}
                        width={128}
                        height={128}
                        className="h-32 w-32 object-cover"
                        src={student.image}
                        style={{
                          objectPosition: `50% ${student.avatarPosY ?? 50}%`,
                        }}
                      />
                      <p className="mt-2 text-center font-mincho text-[10px] tracking-[0.2em] text-[#b5766a]">
                        {student.classGroup} • 2023–2027
                      </p>
                    </div>
                  </Parallax>

                  <div className="space-y-2 pt-2 text-center sm:text-left">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e8c4c0] bg-[#f9e5e2] px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[#b04350]">
                      ✿ Profil Anggota
                    </span>
                    <h1 className="font-mincho text-3xl font-bold tracking-tight text-[#4a3732] sm:text-4xl">
                      {student.name}
                    </h1>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#b5766a]">
                      {student.role}
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1 sm:justify-start">
                      <span className="rounded-full border border-[#e8c4c0] bg-[#f9e5e2] px-2.5 py-1 text-[10px] font-semibold text-[#b04350]">
                        {student.classGroup}
                      </span>
                      <span className="rounded-full border border-[#e8d8c8] bg-white/70 px-2.5 py-1 text-[10px] font-semibold text-[#a5424f]">
                        NPM {student.nisn}
                      </span>
                      <span className="rounded-full border border-[#e8d8c8] bg-white/60 px-2.5 py-1 text-[10px] text-[#9d867d]">
                        Teknik Informatika
                      </span>
                    </div>
                  </div>
                </div>

                <SakuraDivider />

                <div className="relative rounded-2xl border border-[#e8d8c8] border-l-4 border-l-[#c84a5b]/70 bg-white/55 p-6">
                  <span className="material-symbols-outlined absolute right-3 top-3 text-2xl text-[#e0a0a8]">
                    format_quote
                  </span>
                  <p className="pr-8 font-mincho text-lg leading-relaxed text-[#7b4d47]">
                    {student.quote}
                  </p>
                  <p className="mt-3 font-jp text-[10px] tracking-[0.25em] text-[#b5766a]">
                    一期一会 — ICHI-GO ICHI-E
                  </p>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-[#b5766a]">
                    <span>署名 • Tanda Tangan</span>
                    <span className="font-jp normal-case tracking-normal">
                      お願いします
                    </span>
                  </div>
                  <div className="h-14 rounded-lg border-b border-dashed border-[#c9aa96] bg-gradient-to-b from-transparent to-white/35" />
                </div>

                <SakuraDivider />

                <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                  <div className="flex items-center gap-2">
                    <a
                      href={student.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Instagram"
                      title="Instagram"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e8d8c8] bg-white/70 text-[#b5766a] transition-colors hover:border-[#c84a5b]/50 hover:text-[#b04350]"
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
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e8d8c8] bg-white/70 text-[#b5766a] transition-colors hover:border-[#c84a5b]/50 hover:text-[#b04350]"
                    >
                      <span className="material-symbols-outlined text-base">
                        alternate_email
                      </span>
                    </a>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-[#9d867d]">
                    <span className="material-symbols-outlined text-sm text-[#c84a5b]">
                      verified
                    </span>
                    Terverifikasi Panitia Buku Tahunan
                  </span>
                </div>
              </div>
            </article>

            <p className="mt-6 text-center font-jp text-[11px] tracking-[0.2em] text-[#b5766a]/80">
              桜の記憶 • Satu halaman dari seribu kenangan
            </p>
          </div>
        </main>

        <SiteFooter theme="paper" />
      </div>
    </div>
  );
}

export default function DetailProfilPage({
  params,
}: {
  params: Promise<{ nisn: string }>;
}) {
  return (
    <Suspense fallback={<DetailProfilSkeleton />}>
      <DetailProfilContent params={params} />
    </Suspense>
  );
}
