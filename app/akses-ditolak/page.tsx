import type { Metadata } from "next";
import Link from "next/link";
import PageBackground from "@/components/PageBackground";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { logoutAction } from "../actions/auth";

export const metadata: Metadata = {
  title: "Akses Ditolak | Nexorika Yearbook",
  description:
    "Halaman yang kamu tuju hanya bisa dibuka dengan peran akun yang sesuai.",
};

export default async function AksesDitolakPage({
  searchParams,
}: {
  searchParams: Promise<{ need?: string }>;
}) {
  const { need } = await searchParams;
  const butuhAdmin = need === "admin";

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#fffaf5] font-body-md text-[#3d2b35] antialiased">
      <PageBackground variant="washi" petals={false} />

      <div className="relative z-10 flex min-h-screen w-full flex-col">
        <SiteHeader theme="paper" />

        <main className="flex flex-1 items-center justify-center px-5 py-16 sm:px-8">
          <div className="washi-paper animate-pop relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#e6d4c4] p-8 text-center shadow-[0_35px_90px_-40px_rgba(90,55,40,0.5)] sm:p-10">
            <div className="absolute left-0 top-0 h-1.5 w-full bg-gradient-to-r from-[#c84a5b] via-[#e0a0a8] to-transparent" />

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#b04350] to-[#d2727c] text-white shadow-[0_14px_30px_-12px_rgba(176,67,80,0.75)]">
              <span className="material-symbols-outlined text-3xl">
                lock
              </span>
            </div>

            <h1 className="mt-5 font-mincho text-2xl font-bold text-[#4a3732]">
              Akses Ditolak
            </h1>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#9d867d]">
              {butuhAdmin
                ? "Halaman Admin Console hanya bisa dibuka oleh akun panitia (ADMIN). Akun yang sedang masuk adalah mahasiswa."
                : "Halaman Kelola Profil & File hanya bisa dibuka oleh akun mahasiswa. Akun yang sedang masuk bukan mahasiswa."}
            </p>
            <p className="mt-3 text-[11px] leading-relaxed text-[#b5766a]">
              Keluar dulu, lalu masuk kembali dengan peran yang sesuai.
            </p>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_25px_-10px_rgba(176,67,80,0.7)] transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <span className="material-symbols-outlined text-base">
                    logout
                  </span>
                  Keluar &amp; masuk sebagai {butuhAdmin ? "admin" : "mahasiswa"}
                </button>
              </form>

              <Link
                href="/beranda"
                className="inline-flex items-center gap-2 rounded-xl border border-[#e8c4c0] bg-white/80 px-6 py-3.5 text-sm font-semibold text-[#7b4d47] transition-colors hover:bg-white"
              >
                <span className="material-symbols-outlined text-base">
                  arrow_back
                </span>
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        </main>

        <SiteFooter theme="paper" />
      </div>
    </div>
  );
}
