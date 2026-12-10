import Link from "next/link";
import PageBackground from "@/components/PageBackground";

export default function NotFound() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#fdf6ec] font-body-md text-[#4a3732] antialiased">
      <PageBackground variant="washi" petals={false} />

      <main className="relative z-10 flex min-h-screen items-center justify-center px-5 py-16 sm:px-8">
        <div className="washi-paper animate-pop relative w-full max-w-md overflow-hidden rounded-3xl border border-[#e6d4c4] p-8 text-center shadow-[0_35px_90px_-40px_rgba(90,55,40,0.5)] sm:p-10">
          <div className="absolute left-0 top-0 h-1.5 w-full bg-gradient-to-r from-[#c84a5b] via-[#e0a0a8] to-transparent" />
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#e8c4c0] bg-[#f9e5e2]">
            <span className="material-symbols-outlined text-3xl text-[#c84a5b]">
              search_off
            </span>
          </div>
          <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.25em] text-[#b5766a]">
            404 • Halaman Tidak Ditemukan
          </p>
          <h1 className="mt-2 font-mincho text-2xl font-bold text-[#4a3732]">
            Halaman Ini Tidak Ada di Album
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#9d867d]">
            Tautan yang kamu buka mungkin sudah dipindahkan atau salah tulis.
            Yuk kembali ke halaman kenangan yang masih ada.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/beranda"
              className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-6 py-3 text-sm font-bold text-white shadow-[0_10px_25px_-10px_rgba(176,67,80,0.7)] transition-all hover:-translate-y-0.5 active:scale-[0.98]"
            >
              Kembali ke Beranda
              <span className="material-symbols-outlined text-base transition-transform group-hover:translate-x-0.5">
                arrow_forward
              </span>
            </Link>
            <Link
              href="/bantuan"
              className="inline-flex items-center gap-2 rounded-xl border border-[#e8c4c0] bg-white/80 px-6 py-3 text-sm font-semibold text-[#7b4d47] transition-colors hover:border-[#c84a5b]/40 hover:bg-white hover:text-[#b04350]"
            >
              Pusat Bantuan
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
