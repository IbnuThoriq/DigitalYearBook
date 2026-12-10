"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { logoutAction } from "../actions/auth";

function AksesDitolakInner() {
  const searchParams = useSearchParams();
  const butuhAdmin = searchParams.get("need") === "admin";

  return (
    <>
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
    </>
  );
}

export default function AksesDitolakContent() {
  return (
    <Suspense fallback={null}>
      <AksesDitolakInner />
    </Suspense>
  );
}
