"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { registerAction } from "../actions/auth";

const inputClass =
  "w-full rounded-xl border border-[#e8d8c8] bg-white/75 px-4 py-3.5 text-sm text-[#4a3732] outline-none transition-all placeholder:text-[#c0a9a0] focus:border-[#c84a5b]/50 focus:bg-white focus:ring-4 focus:ring-[#c84a5b]/10 aria-[invalid=true]:border-[#c84a5b] aria-[invalid=true]:ring-4 aria-[invalid=true]:ring-[#c84a5b]/10";

export default function RegistrasiForm() {
  const [name, setName] = useState("");
  const [nisn, setNisn] = useState("");
  const [email, setEmail] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, pending] = useActionState(registerAction, {});

  if (state.success) {
    return (
      <div className="washi-paper animate-pop relative overflow-hidden rounded-3xl border border-[#e6d4c4] p-8 text-center shadow-[0_35px_90px_-40px_rgba(90,55,40,0.5)] sm:p-10">
        <div className="absolute left-0 top-0 h-1.5 w-full bg-gradient-to-r from-[#c84a5b] via-[#e0a0a8] to-transparent" />
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#b04350] to-[#d2727c] text-white shadow-[0_14px_30px_-12px_rgba(176,67,80,0.75)]">
          <span className="material-symbols-outlined text-3xl">how_to_reg</span>
        </div>
        <h2 className="mt-5 font-mincho text-2xl font-bold text-[#4a3732]">
          Akun Berhasil Diaktifkan
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#9d867d]">
          {state.success} Gunakan NPM dan kata sandi barumu untuk masuk ke
          Nexorika Yearbook.
        </p>
        <Link
          href="/"
          className="group mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_25px_-10px_rgba(176,67,80,0.7)] transition-all hover:-translate-y-0.5 active:scale-[0.98]"
        >
          Masuk Sekarang
          <span className="material-symbols-outlined text-base transition-transform group-hover:translate-x-0.5">
            arrow_forward
          </span>
        </Link>
      </div>
    );
  }

  const fields: {
    id: string;
    label: string;
    type: string;
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    autoComplete: string;
    inputMode?: "numeric" | "email";
  }[] = [
    {
      id: "name",
      label: "Nama Lengkap",
      type: "text",
      value: name,
      onChange: setName,
      placeholder: "Nama lengkap sesuai data kelas",
      autoComplete: "name",
    },
    {
      id: "nisn",
      label: "NPM",
      type: "text",
      inputMode: "numeric",
      value: nisn,
      onChange: setNisn,
      placeholder: "Contoh: 202343502006",
      autoComplete: "username",
    },
    {
      id: "email",
      label: "Email Aktif",
      type: "email",
      inputMode: "email",
      value: email,
      onChange: setEmail,
      placeholder: "nama@students.nexorika.sch.id",
      autoComplete: "email",
    },
    {
      id: "inviteCode",
      label: "Kode Undangan",
      type: "text",
      value: inviteCode,
      onChange: setInviteCode,
      placeholder: "Kode dari panitia saat aktivasi",
      autoComplete: "off",
    },
  ];

  return (
    <form
      action={formAction}
      noValidate
      className="washi-paper relative overflow-hidden rounded-3xl border border-[#e6d4c4] p-8 shadow-[0_35px_90px_-40px_rgba(90,55,40,0.5)] sm:p-10"
    >
      <div className="absolute left-0 top-0 h-1.5 w-full bg-gradient-to-r from-[#c84a5b] via-[#e0a0a8] to-transparent" />
      <div
        aria-hidden="true"
        className="animate-stamp absolute right-6 top-6 flex h-12 w-12 -rotate-12 items-center justify-center rounded-full border-2 border-[#c84a5b]/70 font-mincho text-xl font-bold text-[#c84a5b]/80 hanko"
      >
        桜
      </div>

      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#b5766a]">
        ✿ Aktivasi Akun Mahasiswa
      </p>
      <h2 className="mt-2 font-mincho text-2xl font-bold text-[#4a3732]">
        Registrasi Akun
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[#9d867d]">
        Aktifkan akunmu dengan NPM dan kode undangan yang diberikan panitia
        buku tahunan saat pembagian akun kelas.
      </p>

      {state.error ? (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-[#e8c4c0] bg-white/70 px-4 py-3 text-xs font-medium text-[#b04350]"
        >
          {state.error}
        </p>
      ) : null}

      <div className="mt-7 space-y-5">
        {fields.map((field) => (
          <div key={field.id}>
            <label
              htmlFor={`reg-${field.id}`}
              className="mb-2 block text-xs font-bold tracking-wide text-[#7b4d47]"
            >
              {field.label}
            </label>
            <input
              id={`reg-${field.id}`}
              name={field.id}
              type={field.type}
              inputMode={field.inputMode}
              value={field.value}
              onChange={(event) => field.onChange(event.target.value)}
              placeholder={field.placeholder}
              autoComplete={field.autoComplete}
              required
              className={inputClass}
            />
          </div>
        ))}

        <div>
          <label
            htmlFor="reg-password"
            className="mb-2 block text-xs font-bold tracking-wide text-[#7b4d47]"
          >
            Kata Sandi Baru
          </label>
          <div className="relative">
            <input
              id="reg-password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Minimal 8 karakter"
              autoComplete="new-password"
              required
              className={`${inputClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((shown) => !shown)}
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#b5766a] transition hover:text-[#b04350]"
            >
              <span className="material-symbols-outlined text-lg">
                {showPassword ? "visibility_off" : "visibility"}
              </span>
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="reg-confirm"
            className="mb-2 block text-xs font-bold tracking-wide text-[#7b4d47]"
          >
            Konfirmasi Kata Sandi
          </label>
          <input
            id="reg-confirm"
            name="confirmPassword"
            type={showPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Ulangi kata sandi barumu"
            autoComplete="new-password"
            required
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={pending || password !== confirmPassword}
          className="shine-btn group flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-6 py-3.5 text-sm font-bold tracking-wide text-white shadow-[0_12px_28px_-12px_rgba(176,67,80,0.75)] transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="material-symbols-outlined relative z-10 text-lg">
            how_to_reg
          </span>
          <span className="relative z-10">
            {pending ? "Mengaktifkan..." : "Aktifkan Akun"}
          </span>
        </button>
      </div>

      <p className="mt-5 text-center text-xs text-[#9d867d]">
        Sudah punya akun?{" "}
        <Link href="/" className="font-bold text-[#b04350] hover:underline">
          Masuk di sini
        </Link>
      </p>
    </form>
  );
}
