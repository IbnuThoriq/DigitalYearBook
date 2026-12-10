import type { Metadata } from "next";
import PageBackground from "@/components/PageBackground";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AksesDitolakContent from "./AksesDitolakContent";

export const metadata: Metadata = {
  title: "Akses Ditolak | Nexorika Yearbook",
  description:
    "Halaman yang kamu tuju hanya bisa dibuka dengan peran akun yang sesuai.",
};

export default function AksesDitolakPage() {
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

            <AksesDitolakContent />
          </div>
        </main>

        <SiteFooter theme="paper" />
      </div>
    </div>
  );
}
