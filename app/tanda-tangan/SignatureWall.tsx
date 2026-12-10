"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { submitSignatureAction } from "@/lib/actions";
import {
  SIGNATURE_MAX_LENGTH,
  SIGNATURE_MIN_LENGTH,
  type SignatureEntryView,
  type StudentSummary,
} from "@/lib/yearbook";
import Reveal from "@/components/Reveal";

type ToastState = { id: number; message: string };

function initialsOf(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

const inputClass =
  "w-full rounded-xl border border-[#e8d8c8] bg-white/75 py-3 px-4 text-sm text-[#4a3732] outline-none transition-all placeholder:text-[#c0a9a0] focus:border-[#c84a5b]/50 focus:bg-white focus:ring-4 focus:ring-[#c84a5b]/10 aria-[invalid=true]:border-[#c84a5b] aria-[invalid=true]:ring-4 aria-[invalid=true]:ring-[#c84a5b]/10";

export default function SignatureWall({
  initialEntries,
  students,
}: {
  initialEntries: SignatureEntryView[];
  students: StudentSummary[];
}) {
  const [entries, setEntries] = useState<SignatureEntryView[]>(initialEntries);
  const [query, setQuery] = useState("");
  const [name, setName] = useState("");
  const [classGroup, setClassGroup] = useState("");
  const [message, setMessage] = useState("");
  const [toStudentId, setToStudentId] = useState("");
  const [errors, setErrors] = useState<{
    name?: string;
    classGroup?: string;
    message?: string;
  }>({});
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filteredEntries = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return entries;
    return entries.filter((entry) =>
      [entry.name, entry.classGroup, entry.message, entry.toName ?? ""].some(
        (value) => value.toLowerCase().includes(needle),
      ),
    );
  }, [entries, query]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedClass = classGroup.trim();
    const trimmedMessage = message.trim();
    const nextErrors: typeof errors = {};

    if (trimmedName.length < 3) {
      nextErrors.name = "Nama minimal 3 karakter.";
    }
    if (trimmedClass.length < 2) {
      nextErrors.classGroup = "Kelas wajib diisi, misalnya R71.";
    }
    if (trimmedMessage.length < SIGNATURE_MIN_LENGTH) {
      nextErrors.message = `Pesan minimal ${SIGNATURE_MIN_LENGTH} karakter.`;
    } else if (trimmedMessage.length > SIGNATURE_MAX_LENGTH) {
      nextErrors.message = `Pesan maksimal ${SIGNATURE_MAX_LENGTH} karakter.`;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const result = await submitSignatureAction({
      name: trimmedName,
      classGroup: trimmedClass,
      message: trimmedMessage,
      toStudentId: toStudentId || undefined,
    });

    if (!result.ok || !result.data) {
      setErrors({ message: result.error ?? "Gagal mengirim tanda tangan." });
      return;
    }

    const entry: SignatureEntryView = result.data;
    setEntries((current) => [entry, ...current]);
    setQuery("");
    setMessage("");
    setToStudentId("");
    setErrors({});

    setToast({
      id: Date.now(),
      message: "Tanda tangan tersimpan. Terima kasih sudah meninggalkan kenangan!",
    });
  };

  return (
    <>
      <div className="mx-auto grid w-full max-w-[1360px] grid-cols-1 gap-10 px-5 pb-20 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-12">
        <section
          aria-labelledby="form-tanda-tangan"
          className="lg:col-span-5"
        >
          <form
            onSubmit={handleSubmit}
            noValidate
            className="washi-paper relative overflow-hidden rounded-3xl border border-[#e6d4c4] p-7 shadow-[0_35px_90px_-40px_rgba(90,55,40,0.5)] sm:p-8 lg:sticky lg:top-28"
          >
            <div className="absolute left-0 top-0 h-1.5 w-full bg-gradient-to-r from-[#c84a5b] via-[#e0a0a8] to-transparent" />
            <div
              aria-hidden="true"
              className="animate-stamp absolute right-6 top-6 flex h-12 w-12 -rotate-12 items-center justify-center rounded-full border-2 border-[#c84a5b]/70 font-mincho text-xl font-bold text-[#c84a5b]/80 hanko"
            >
              桜
            </div>

            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#b5766a]">
              署名 • Tanda Tangan
            </p>
            <h2
              id="form-tanda-tangan"
              className="mt-2 font-mincho text-2xl font-bold text-[#4a3732]"
            >
              Tandatangani Kenangan
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#9d867d]">
              Tulis nama dan pesan hangat untuk kawan seangkatan. Tanda
              tanganmu langsung muncul di tembok kenangan di samping.
            </p>

            <div className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="signature-name"
                  className="mb-2 block text-xs font-bold tracking-wide text-[#7b4d47]"
                >
                  Nama
                </label>
                <input
                  id="signature-name"
                  type="text"
                  required
                  maxLength={60}
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Nama lengkap kamu"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "signature-name-error" : undefined}
                  className={inputClass}
                />
                {errors.name ? (
                  <p id="signature-name-error" className="mt-1.5 text-xs font-medium text-[#b04350]">
                    {errors.name}
                  </p>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="signature-class"
                    className="mb-2 block text-xs font-bold tracking-wide text-[#7b4d47]"
                  >
                    Kelas
                  </label>
                  <input
                    id="signature-class"
                    type="text"
                    required
                    maxLength={10}
                    value={classGroup}
                    onChange={(event) => setClassGroup(event.target.value)}
                    placeholder="cth R71"
                    aria-invalid={Boolean(errors.classGroup)}
                    aria-describedby={
                      errors.classGroup ? "signature-class-error" : undefined
                    }
                    className={inputClass}
                  />
                  {errors.classGroup ? (
                    <p id="signature-class-error" className="mt-1.5 text-xs font-medium text-[#b04350]">
                      {errors.classGroup}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="signature-to"
                    className="mb-2 block text-xs font-bold tracking-wide text-[#7b4d47]"
                  >
                    Untuk <span className="font-medium text-[#b5766a]">(opsional)</span>
                  </label>
                  <select
                    id="signature-to"
                    value={toStudentId}
                    onChange={(event) => setToStudentId(event.target.value)}
                    className={inputClass}
                  >
                    <option value="">Semua kawan</option>
                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="signature-message"
                    className="block text-xs font-bold tracking-wide text-[#7b4d47]"
                  >
                    Pesan kenangan
                  </label>
                  <span
                    className={`text-[10px] font-semibold ${
                      message.trim().length > SIGNATURE_MAX_LENGTH
                        ? "text-[#b04350]"
                        : "text-[#b5766a]"
                    }`}
                  >
                    {message.trim().length}/{SIGNATURE_MAX_LENGTH}
                  </span>
                </div>
                <textarea
                  id="signature-message"
                  required
                  rows={4}
                  maxLength={SIGNATURE_MAX_LENGTH + 40}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Tulis pesan hangat untuk kawan seangkatan…"
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={
                    errors.message ? "signature-message-error" : undefined
                  }
                  className={`${inputClass} resize-none leading-relaxed`}
                />
                {errors.message ? (
                  <p id="signature-message-error" className="mt-1.5 text-xs font-medium text-[#b04350]">
                    {errors.message}
                  </p>
                ) : (
                  <p className="mt-1.5 text-[11px] text-[#b5766a]">
                    Minimal {SIGNATURE_MIN_LENGTH} karakter, maksimal{" "}
                    {SIGNATURE_MAX_LENGTH} karakter.
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="shine-btn group flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-6 py-3.5 text-sm font-bold tracking-wide text-white shadow-[0_12px_28px_-12px_rgba(176,67,80,0.75)] transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <span className="material-symbols-outlined relative z-10 text-lg">
                  draw
                </span>
                <span className="relative z-10">Kirim Tanda Tangan</span>
              </button>
            </div>
          </form>
        </section>

        <section aria-labelledby="tembok-tanda-tangan" className="lg:col-span-7">
          <Reveal>
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#e8c4c0] bg-white/80 px-3 py-1 text-[#b04350]">
                <span className="material-symbols-outlined text-[14px]">
                  draw
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                  Tembok Kenangan
                </span>
              </div>
              <h2
                id="tembok-tanda-tangan"
                className="text-2xl font-bold tracking-tight text-[#4a3732] sm:text-3xl"
              >
                Pesan dari{" "}
                <span className="font-serif italic text-[#c25b80]">Kawan</span>
              </h2>
            </div>

            <div className="relative w-full sm:max-w-[240px]">
              <span className="material-symbols-outlined pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-[#b5766a]">
                search
              </span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari nama atau pesan…"
                aria-label="Cari tanda tangan"
                className="w-full rounded-xl border border-[#e8d8c8] bg-white/80 py-3 pl-11 pr-4 text-sm text-[#4a3732] outline-none transition-all placeholder:text-[#c0a9a0] focus:border-[#c84a5b]/50 focus:bg-white focus:ring-4 focus:ring-[#c84a5b]/10"
              />
              </div>
            </div>
          </Reveal>

          <p className="mb-5 text-xs font-medium text-[#9d867d]" role="status">
            {filteredEntries.length} tanda tangan
            {query.trim() ? ` untuk “${query.trim()}”` : " dari kawan seangkatan"}
          </p>

          {filteredEntries.length ? (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {filteredEntries.map((entry, index) => {
                return (
                  <motion.li
                    key={entry.id}
                    className="h-full"
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{
                      type: "spring",
                      stiffness: 140,
                      damping: 22,
                      delay: (index % 2) * 0.07,
                    }}
                  >
                    <div className="card-lift relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#e8d8c8] bg-[#fdf6ec]/90 p-5 shadow-[0_18px_45px_-28px_rgba(90,55,40,0.55)] hover:border-[#c84a5b]/35">
                    <span className="tape absolute -top-1 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-2 rounded-sm" />
                    <span className="material-symbols-outlined absolute right-4 top-4 text-xl text-[#e0a0a8]">
                      format_quote
                    </span>

                    <p className="pr-6 pt-2 font-mincho text-[15px] leading-relaxed text-[#7b4d47]">
                      {entry.message}
                    </p>

                    <div className="mt-4 flex items-center gap-3 border-t border-[#ecdfd2] pt-4">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#b04350] to-[#d2727c] text-[11px] font-bold text-white">
                        {initialsOf(entry.name)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-[#4a3732]">
                          {entry.name}
                        </span>
                        <span className="block text-[11px] text-[#a88895]">
                          Kelas {entry.classGroup} • {entry.dateLabel}
                        </span>
                      </span>
                    </div>

                    {entry.toName || entry.targetNisn ? (
                      <p className="mt-3 text-[11px] font-medium text-[#9d867d]">
                        Untuk{" "}
                        {entry.targetNisn ? (
                          <Link
                            href={`/profil/${entry.targetNisn}`}
                            className="font-bold text-[#b04350] hover:underline"
                          >
                            {entry.toName}
                          </Link>
                        ) : (
                          <span className="font-bold text-[#b04350]">
                            {entry.toName}
                          </span>
                        )}
                      </p>
                    ) : null}
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          ) : (
            <Reveal>
              <div className="rounded-3xl border border-dashed border-[#dcc3b0] bg-[#fdf6ec]/70 p-10 text-center sm:p-14">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#e8c4c0] bg-[#f9e5e2]">
                <span className="material-symbols-outlined text-3xl text-[#c84a5b]">
                  search_off
                </span>
              </div>
              <h3 className="mt-5 font-mincho text-xl font-bold text-[#4a3732]">
                Tanda tangan tidak ditemukan
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#9d867d]">
                Coba kata kunci lain, atau jadilah yang pertama meninggalkan
                pesan untuk pencarian ini.
              </p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-5 py-3 text-xs font-bold text-white shadow-[0_10px_25px_-10px_rgba(176,67,80,0.7)] transition-all hover:-translate-y-0.5 active:scale-[0.98]"
              >
                Tampilkan semua tanda tangan
              </button>
              </div>
            </Reveal>
          )}

          <Reveal>
            <div className="mt-6 flex items-center gap-4 rounded-2xl border border-[#e8d8c8] bg-white/60 px-5 py-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f9e5e2] text-[#b04350]">
              <span className="material-symbols-outlined text-lg">groups</span>
            </span>
            <p className="text-xs leading-relaxed text-[#9d867d]">
              Belum ada di katalog? Jelajahi{" "}
              <Link href="/profil" className="font-bold text-[#b04350] hover:underline">
                profil kawan seangkatan
              </Link>{" "}
              atau kembali ke{" "}
              <Link href="/album" className="font-bold text-[#b04350] hover:underline">
                album & kegiatan
              </Link>{" "}
              untuk mengenang momen bersama.
            </p>
            <span className="relative ml-auto hidden h-11 w-11 shrink-0 overflow-hidden rounded-full ring-2 ring-white sm:block">
              <Image
                src={students[0]?.image ?? "/images/japanese-school.png"}
                alt=""
                fill
                sizes="44px"
                className="object-cover"
              />
            </span>
            </div>
          </Reveal>
        </section>
      </div>

      {toast ? (
        <div
          key={toast.id}
          role="status"
          className="animate-rise pointer-events-none fixed bottom-5 right-5 z-[95] flex max-w-sm items-center gap-3 rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-[0_20px_50px_-20px_rgba(74,45,64,0.45)] backdrop-blur-xl"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#b04350] to-[#d2727c] text-white">
            <span className="material-symbols-outlined text-lg">check</span>
          </span>
          <p className="text-xs font-medium text-[#4a2f3b]">{toast.message}</p>
        </div>
      ) : null}
    </>
  );
}
