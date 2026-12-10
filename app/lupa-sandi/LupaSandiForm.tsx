"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import {
  forgotPasswordAction,
  updatePasswordAction,
} from "../actions/auth";

const inputClass =
  "w-full rounded-xl border border-[#e8d8c8] bg-white/75 py-3.5 pl-12 pr-4 text-sm text-[#4a3732] outline-none transition-all placeholder:text-[#c0a9a0] focus:border-[#c84a5b]/50 focus:bg-white focus:ring-4 focus:ring-[#c84a5b]/10";

export default function LupaSandiForm() {
  const [mode, setMode] = useState<"request" | "reset">("request");
  const [requestState, requestAction, requestPending] = useActionState(
    forgotPasswordAction,
    {},
  );
  const [resetState, resetAction, resetPending] = useActionState(
    updatePasswordAction,
    {},
  );

  useEffect(() => {
    // Tautan recovery dari Supabase membawa token di hash URL.
    const hash = window.location.hash;
    if (hash.includes("type=recovery") || hash.includes("access_token")) {
      queueMicrotask(() => setMode("reset"));
    }
  }, []);

  if (mode === "reset") {
    return (
      <form
        action={resetAction}
        className="washi-paper relative overflow-hidden rounded-3xl border border-[#e6d4c4] p-8 shadow-[0_35px_90px_-40px_rgba(90,55,40,0.5)] sm:p-10"
      >
        <div className="absolute left-0 top-0 h-1.5 w-full bg-gradient-to-r from-[#c84a5b] via-[#e0a0a8] to-transparent" />
        <h2 className="font-mincho text-2xl font-bold text-[#4a3732]">
          Kata Sandi Baru
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#9d867d]">
          Masukkan kata sandi baru untuk akunmu.
        </p>

        {resetState.error ? (
          <p role="alert" className="mt-5 text-xs font-medium text-[#b04350]">
            {resetState.error}
          </p>
        ) : null}
        {resetState.success ? (
          <p className="mt-5 text-xs font-medium text-[#4a8f5b]">
            {resetState.success}
          </p>
        ) : null}

        <div className="mt-7">
          <label
            htmlFor="new-password"
            className="mb-2 block text-xs font-bold tracking-wide text-[#7b4d47]"
          >
            KATA SANDI BARU
          </label>
          <input
            id="new-password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="Minimal 8 karakter"
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={resetPending}
          className="shine-btn group mt-7 flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-6 py-3.5 text-sm font-bold tracking-wide text-white shadow-[0_12px_28px_-12px_rgba(176,67,80,0.75)] transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {resetPending ? "Menyimpan..." : "Simpan Kata Sandi"}
        </button>
      </form>
    );
  }

  if (requestState.success) {
    return (
      <div className="washi-paper animate-pop relative overflow-hidden rounded-3xl border border-[#e6d4c4] p-8 text-center shadow-[0_35px_90px_-40px_rgba(90,55,40,0.5)] sm:p-10">
        <div className="absolute left-0 top-0 h-1.5 w-full bg-gradient-to-r from-[#c84a5b] via-[#e0a0a8] to-transparent" />
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#b04350] to-[#d2727c] text-white shadow-[0_14px_30px_-12px_rgba(176,67,80,0.75)]">
          <span className="material-symbols-outlined text-3xl">mark_email_read</span>
        </div>
        <h2 className="mt-5 font-mincho text-2xl font-bold text-[#4a3732]">
          Tautan Reset Dikirim
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#9d867d]">
          {requestState.success} Periksa kotak masuk emailmu.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_25px_-10px_rgba(176,67,80,0.7)] transition-all hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          Kembali Masuk
        </Link>
      </div>
    );
  }

  return (
    <form
      action={requestAction}
      className="washi-paper relative overflow-hidden rounded-3xl border border-[#e6d4c4] p-8 shadow-[0_35px_90px_-40px_rgba(90,55,40,0.5)] sm:p-10"
    >
      <div className="absolute left-0 top-0 h-1.5 w-full bg-gradient-to-r from-[#c84a5b] via-[#e0a0a8] to-transparent" />
      <div className="mb-6 flex items-center justify-between">
        <span className="rounded-full border border-[#e8c4c0] bg-white/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#b04350]">
          ✿ Pemulihan Akun
        </span>
        <span className="font-mincho text-2xl text-[#c84a5b]/60">桜</span>
      </div>

      <h2 className="font-mincho text-2xl font-bold text-[#4a3732]">
        Lupa Kata Sandi?
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[#9d867d]">
        Masukkan NPM atau alamat email akunmu, lalu kami kirim tautan untuk
        membuat kata sandi baru.
      </p>

      {requestState.error ? (
        <p role="alert" className="mt-5 text-xs font-medium text-[#b04350]">
          {requestState.error}
        </p>
      ) : null}

      <div className="mt-7">
        <label
          htmlFor="reset-identity"
          className="mb-2 block text-xs font-bold tracking-wide text-[#7b4d47]"
        >
          NPM / EMAIL
        </label>
        <div className="relative">
          <span className="material-symbols-outlined pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-[#b5766a]">
            badge
          </span>
          <input
            id="reset-identity"
            name="identity"
            type="text"
            required
            autoComplete="username"
            placeholder="Contoh: 202343502006 atau nama@students.nexorika.sch.id"
            className={inputClass}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={requestPending}
        className="shine-btn group mt-7 flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-6 py-3.5 text-sm font-bold tracking-wide text-white shadow-[0_12px_28px_-12px_rgba(176,67,80,0.75)] transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="material-symbols-outlined relative z-10 text-lg">
          lock_reset
        </span>
        <span className="relative z-10">
          {requestPending ? "Mengirim..." : "Kirim Tautan Reset"}
        </span>
      </button>

      <p className="mt-5 text-center text-xs text-[#9d867d]">
        Sudah ingat kata sandimu?{" "}
        <Link href="/" className="font-bold text-[#b04350] hover:underline">
          Masuk di sini
        </Link>
      </p>
    </form>
  );
}
