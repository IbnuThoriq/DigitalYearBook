"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import PageBackground from "@/components/PageBackground";
import PageLoading from "@/components/PageLoading";
import Parallax from "@/components/Parallax";

const FEATURES = [
  { icon: "auto_stories", label: "Interactive Yearbook" },
  { icon: "photo_library", label: "HD Memories Gallery" },
  { icon: "draw", label: "Digital Signature" },
];

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <LoginContent />
    </Suspense>
  );
}

function LoginContent() {
  const [role, setRole] = useState<"siswa" | "admin">("siswa");
  const [showPassword, setShowPassword] = useState(false);
  const [nisn, setNisn] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const searchParams = useSearchParams();
  const errorMessage = {
    incomplete: "Lengkapi identitas dan kata sandi.",
    notfound: "Identitas tidak ditemukan atau akun belum diaktifkan.",
    invalid: "Identitas atau kata sandi tidak sesuai.",
    auth: "Sesi berakhir, silakan masuk kembali.",
  }[searchParams.get("error") ?? ""];

  // Peran dipakai sebagai petunjuk placeholder; keputusan sesungguhnya
  // diambil server dari data user di database.

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#170f19] font-body-md text-white antialiased">
      <PageBackground variant="fuji" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="flex items-center justify-between px-6 py-6 sm:px-10 lg:px-16">
          <div className="flex items-center gap-3">
            <span className="relative block aspect-[720/529] h-10 shrink-0 sm:h-11">
              <Image
                src="/images/nexorika-emblem-mark.png"
                alt="Logo Nexorika"
                fill
                sizes="(min-width: 640px) 60px, 54px"
                className="object-contain drop-shadow-[0_1px_2px_rgba(120,40,60,0.35)]"
                priority
              />
            </span>
            <div>
              <p className="font-semibold tracking-[0.18em] text-white">
                NEXORIKA
              </p>
              <p className="text-[10px] tracking-[0.25em] text-pink-200/70">
                DIGITAL YEARBOOK
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-3 text-xs tracking-widest text-white/60 sm:flex">
            <span className="font-jp">令和七年度</span>
            <span className="h-1 w-1 rounded-full bg-pink-300" />
            <span>EDITION 2023–2027</span>
          </div>
        </header>

        <section className="flex flex-1 items-center px-5 py-8 sm:px-10 lg:px-16">
          <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="relative flex min-w-0 flex-col text-white lg:col-span-7">
              <span
                aria-hidden="true"
                className="vertical-jp font-mincho pointer-events-none absolute -right-6 top-0 hidden text-2xl tracking-[0.5em] text-pink-200/25 xl:block"
              >
                桜咲く季節に
              </span>

              <div
                className="animate-rise mb-8 flex items-center gap-3"
                style={{ animationDelay: "0.05s" }}
              >
                <span className="rounded-full border border-pink-200/30 bg-pink-100/10 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-pink-100 backdrop-blur-md">
                  ✿ Official Graduation Edition
                </span>
                <span className="text-xs tracking-widest text-white/40">2023–2027</span>
              </div>

              <div
                className="animate-rise mb-6"
                style={{ animationDelay: "0.12s" }}
              >
                <h1 className="text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                  Nexorika
                  <span className="mt-1 block font-serif text-pink-200 italic sm:ml-3 sm:mt-0 sm:inline">
                    Yearbook.
                  </span>
                </h1>

                <div className="mt-6 flex items-center gap-4">
                  <div className="animate-line h-px w-12 bg-pink-300/70" />
                  <p className="text-sm font-medium tracking-[0.25em] text-pink-100/90">
                    桜の記憶 — MEMORIES OF SAKURA
                  </p>
                </div>
              </div>

              <p
                className="animate-rise max-w-xl text-sm leading-8 text-white/65 sm:text-base"
                style={{ animationDelay: "0.18s" }}
              >
                Setiap perjalanan memiliki cerita, setiap pertemuan meninggalkan
                kenangan. Abadikan jejak tawa, mimpi, dan persahabatan dalam satu
                ruang digital yang akan selalu hidup dalam ingatan.
              </p>

              <div
                className="animate-rise mt-9 flex flex-wrap gap-3"
                style={{ animationDelay: "0.24s" }}
              >
                {FEATURES.map((item) => (
                  <div
                    key={item.label}
                    className="group flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-xs text-white/85 shadow-lg backdrop-blur-md transition-colors hover:border-pink-200/40 hover:bg-pink-100/15"
                  >
                    <span className="material-symbols-outlined text-base text-pink-200">
                      {item.icon}
                    </span>
                    {item.label}
                  </div>
                ))}
              </div>

              <div
                className="animate-rise mt-12 max-w-lg border-l-2 border-pink-300/70 py-2 pl-5"
                style={{ animationDelay: "0.3s" }}
              >
                <p className="font-serif text-lg italic leading-relaxed text-white/90">
                  &ldquo;Some moments become memories. Some memories become
                  forever.&rdquo;
                </p>
                <p className="mt-3 text-[10px] uppercase tracking-[0.25em] text-pink-200/60">
                  A little piece of our story
                </p>
              </div>

              <div className="mt-12 hidden items-center gap-5 text-[10px] tracking-[0.2em] text-white/40 lg:flex">
                <span className="font-jp">友情 • MEMORIES • 青春</span>
                <span className="h-px w-20 bg-white/20" />
                <span>EST. 2023</span>
              </div>
            </div>

            <div className="flex w-full justify-center lg:col-span-5 lg:justify-end">
              <Parallax className="w-full max-w-[440px]" distance={18}>
                <div
                  className="animate-pop relative w-full overflow-hidden rounded-3xl border border-white/25 bg-[#fffaf9]/95 p-7 shadow-[0_30px_100px_-25px_rgba(0,0,0,0.65)] backdrop-blur-2xl sm:p-9"
                  style={{ animationDelay: "0.15s" }}
                >
                <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-rose-300 via-pink-500 to-rose-200" />
                <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-pink-200/30 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-rose-100/40 blur-3xl" />

                <div className="relative mb-8">
                  <div className="mb-5 flex items-center justify-between">
                    <span className="rounded-full border border-[#e8c4c0] bg-[#f9e5e2] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-rose-600">
                      ✿ Member Access
                    </span>
                    <span className="font-mincho text-2xl text-rose-300">桜</span>
                  </div>

                  <h2 className="text-3xl font-bold tracking-tight text-[#39232d]">
                    Selamat Datang
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#8c747e]">
                    Masuk dan temukan kembali setiap cerita indah dalam
                    perjalanan kita.
                  </p>
                </div>

                <div className="relative mb-7 grid grid-cols-2 gap-1 rounded-xl bg-[#f5e9ec] p-1.5">
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-1.5 w-[calc(50%-0.375rem)] rounded-lg bg-white shadow-sm transition-transform duration-300 ease-out ${
                      role === "admin"
                        ? "translate-x-[calc(100%+0.375rem)]"
                        : "translate-x-0"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setRole("siswa")}
                    aria-pressed={role === "siswa"}
                    className={`relative z-10 rounded-lg py-3 text-sm font-semibold transition-colors duration-300 ${
                      role === "siswa"
                        ? "text-[#a44265]"
                        : "text-[#9b828c] hover:text-[#a44265]"
                    }`}
                  >
                    <span className="material-symbols-outlined mr-1 inline-block align-middle text-base">
                      school
                    </span>
                    Mahasiswa
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("admin")}
                    aria-pressed={role === "admin"}
                    className={`relative z-10 rounded-lg py-3 text-sm font-semibold transition-colors duration-300 ${
                      role === "admin"
                        ? "text-[#a44265]"
                        : "text-[#9b828c] hover:text-[#a44265]"
                    }`}
                  >
                    <span className="material-symbols-outlined mr-1 inline-block align-middle text-base">
                      admin_panel_settings
                    </span>
                    Admin
                  </button>
                </div>

                <form method="post" action="/auth/login" className="relative space-y-5">
                  <div>
                    <label
                      htmlFor="nisn"
                      className="mb-2 block text-xs font-bold tracking-wide text-[#654c57]"
                    >
                      NPM / ID IDENTITAS
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-[#b18c9b]">
                        badge
                      </span>
                      <input
                        id="nisn"
                        name="identity"
                        type="text"
                        required
                        autoComplete="username"
                        value={nisn}
                        onChange={(e) => setNisn(e.target.value)}
                        placeholder={
                          role === "siswa"
                            ? "Masukkan NPM kamu"
                            : "Masukkan email admin"
                        }
                        className="w-full rounded-xl border border-[#ead8df] bg-[#fffafa] py-3.5 pl-12 pr-4 text-sm text-[#39232d] outline-none transition-all placeholder:text-[#c4adb7] focus:border-[#d77d9c] focus:bg-white focus:ring-4 focus:ring-rose-100"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label
                        htmlFor="password"
                        className="text-xs font-bold tracking-wide text-[#654c57]"
                      >
                        KATA SANDI
                      </label>
                      <Link
                        href="/lupa-sandi"
                        className="text-xs font-semibold text-[#bd6685] transition hover:text-[#8f3456]"
                      >
                        Lupa kata sandi?
                      </Link>
                    </div>
                    <div className="relative">
                      <span className="material-symbols-outlined pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-[#b18c9b]">
                        lock
                      </span>
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Masukkan kata sandi"
                        className="w-full rounded-xl border border-[#ead8df] bg-[#fffafa] py-3.5 pl-12 pr-12 text-sm text-[#39232d] outline-none transition-all placeholder:text-[#c4adb7] focus:border-[#d77d9c] focus:bg-white focus:ring-4 focus:ring-rose-100"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((shown) => !shown)}
                        aria-label={
                          showPassword
                            ? "Sembunyikan kata sandi"
                            : "Tampilkan kata sandi"
                        }
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#b18c9b] transition hover:text-[#a44265]"
                      >
                        <span className="material-symbols-outlined text-lg">
                          {showPassword ? "visibility_off" : "visibility"}
                        </span>
                      </button>
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-center gap-2.5 pt-1">
                    <input
                      type="checkbox"
                      name="rememberMe"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 cursor-pointer accent-[#b94f75]"
                    />
                    <span className="text-xs text-[#907984]">
                      Ingat akun saya di perangkat ini
                    </span>
                  </label>

                  {errorMessage ? (
                    <p
                      role="alert"
                      className="rounded-xl border border-[#e8c4c0] bg-[#f9e5e2] px-4 py-3 text-xs font-medium text-[#b04350]"
                    >
                      {errorMessage}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    className="shine-btn group mt-2 flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] py-4 text-sm font-bold tracking-wide text-white shadow-[0_10px_25px_-10px_rgba(176,67,80,0.65)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_15px_30px_-10px_rgba(176,67,80,0.8)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span className="relative z-10">
                      Masuk ke E-Yearbook
                    </span>
                    <span className="material-symbols-outlined relative z-10 text-lg transition-transform duration-300 group-hover:translate-x-1">
                      arrow_forward
                    </span>
                  </button>
                </form>

                <div className="mt-7 rounded-xl border border-[#ecdfd2] bg-white/60 p-4 text-center">
                  <p className="text-xs text-[#907984]">
                    Belum memiliki akun aktivasi?
                  </p>
                  <Link
                    href="/registrasi"
                    className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-[#b04350] hover:underline"
                  >
                    Registrasi Akun
                    <span className="material-symbols-outlined text-sm">
                      open_in_new
                    </span>
                  </Link>
                </div>

                <div className="mt-6 flex items-center justify-center gap-2 text-[10px] tracking-wide text-[#b19aa4]">
                  <span className="material-symbols-outlined text-sm">
                    verified_user
                  </span>
                  Your Memories, Protected with Care
                </div>
                </div>
              </Parallax>
            </div>
          </div>
        </section>

        <footer className="relative flex flex-col items-center justify-between gap-3 border-t border-white/10 bg-[#170f19]/35 px-6 py-5 text-[10px] tracking-wider text-white/50 backdrop-blur-md sm:flex-row sm:px-10 lg:px-16">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-pink-300" />
            <span>© 2026 NEXORIKA YEARBOOK</span>
          </div>
          <div className="flex flex-wrap justify-center gap-5">
            <Link href="/privasi" className="transition hover:text-pink-200">
              Kebijakan Privasi
            </Link>
            <Link href="/bantuan" className="transition hover:text-pink-200">
              Bantuan
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}
