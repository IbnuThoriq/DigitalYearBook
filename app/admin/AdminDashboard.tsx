"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  createAlbumAction,
  createStudentAction,
  deleteAlbumAction,
  deleteStudentAction,
  setAlbumFeaturedAction,
  setAlbumStatusAction,
  setStudentVerificationAction,
  updateAlbumAction,
  updateStudentAction,
} from "@/lib/actions";
import { createClient as createBrowserClient } from "@/lib/supabase/client";
import type {
  AdminAlbumView,
  AdminStudentView,
  AlbumCategory,
} from "@/lib/yearbook";

type AdminStudent = AdminStudentView;
type AdminAlbum = AdminAlbumView;
type VerificationStatus = "verified" | "pending";
type AlbumStatus = "published" | "draft";
type StudentFormValues = Omit<AdminStudent, "id">;
type AlbumFormValues = {
  title: string;
  category: AlbumCategory;
  dateISO: string;
  location: string;
  description: string;
  cover: string;
  photos: { url: string; caption: string }[];
  contributorIds: string[];
  status: AlbumStatus;
  featured: boolean;
};
type ActivityKind = "student" | "album" | "upload" | "review";

const VERIFICATION_OPTIONS: { value: VerificationStatus; label: string }[] = [
  { value: "verified", label: "Terverifikasi" },
  { value: "pending", label: "Menunggu Verifikasi" },
];

const ALBUM_STATUS_OPTIONS: { value: AlbumStatus; label: string }[] = [
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
];

const ALBUM_CATEGORY_JP: Record<string, string> = {
  Wisuda: "卒業式",
  Perjalanan: "遠足",
  Olahraga: "運動会",
  Seni: "文化祭",
  Akademik: "実習試験",
  Sosial: "奉仕活動",
};

function jpForCategory(category: string) {
  return ALBUM_CATEGORY_JP[category] ?? category;
}

const DEFAULT_ALBUM_FORM: AlbumFormValues = {
  title: "",
  category: "Wisuda",
  dateISO: "2026-01-01",
  location: "",
  description: "",
  cover: "/images/japanese-school.png",
  photos: [],
  contributorIds: [],
  status: "draft",
  featured: false,
};

const DEFAULT_STUDENT_FORM: StudentFormValues = {
  name: "",
  nisn: "",
  classGroup: "R71",
  major: "Teknik Informatika",
  role: "",
  quote: "",
  image: "/images/japanese-school.png",
  instagramUrl: "",
  portfolioUrl: "",
  verification: "pending",
};

const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function formatAlbumDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const monthName = MONTHS_ID[month - 1];
  if (!year || !month || !day || !monthName) return iso;
  return `${day} ${monthName} ${year}`;
}

function formatStorage(mb: number) {
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(1).replace(".", ",")} GB`;
  }
  return `${Math.round(mb)} MB`;
}

type TabKey = "dashboard" | "students" | "albums";

type StudentSortKey = "name-asc" | "name-desc" | "nisn" | "class";

type AlbumSortKey = "newest" | "oldest" | "title" | "photos";

type ToastState = {
  id: number;
  message: string;
  tone: "success" | "error";
};

type StudentModalState =
  | { mode: "create" }
  | { mode: "edit"; student: AdminStudent }
  | { mode: "view"; student: AdminStudent };

type AlbumModalState =
  | { mode: "create" }
  | { mode: "edit"; album: AdminAlbum };

type ActionTone = "neutral" | "success" | "danger";

const TABS: {
  key: TabKey;
  label: string;
  icon: string;
  description: string;
}[] = [
  {
    key: "dashboard",
    label: "Dashboard",
    icon: "space_dashboard",
    description: "Ringkasan & aktivitas",
  },
  {
    key: "students",
    label: "Mahasiswa",
    icon: "groups",
    description: "Profil & verifikasi",
  },
  {
    key: "albums",
    label: "Album",
    icon: "photo_library",
    description: "Kegiatan & publikasi",
  },
];

const STUDENT_SORT_OPTIONS: { value: StudentSortKey; label: string }[] = [
  { value: "name-asc", label: "Nama (A — Z)" },
  { value: "name-desc", label: "Nama (Z — A)" },
  { value: "nisn", label: "NPM" },
  { value: "class", label: "Kelas" },
];

const ALBUM_SORT_OPTIONS: { value: AlbumSortKey; label: string }[] = [
  { value: "newest", label: "Terbaru" },
  { value: "oldest", label: "Terlama" },
  { value: "title", label: "Judul (A — Z)" },
  { value: "photos", label: "Foto Terbanyak" },
];

const INPUT_CLASS =
  "w-full rounded-xl border border-[#e8d8c8] bg-white/85 px-4 py-3 text-sm text-[#4a3732] outline-none transition-all placeholder:text-[#c0a9a0] focus:border-[#c84a5b]/50 focus:bg-white focus:ring-4 focus:ring-[#c84a5b]/10";

const LABEL_CLASS =
  "mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#654c57]";

const DARK_INPUT_CLASS =
  "w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-sm text-white outline-none transition-all placeholder:text-rose-100/30 focus:border-rose-300/60 focus:bg-white/[0.09] focus:ring-4 focus:ring-rose-300/15";

const DARK_LABEL_CLASS =
  "mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-rose-200/60";

const PRIMARY_BUTTON_CLASS =
  "shine-btn inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-5 py-2.5 text-xs font-bold text-white shadow-[0_10px_25px_-10px_rgba(176,67,80,0.65)] transition-all hover:-translate-y-0.5 active:scale-[0.98]";

const SECONDARY_BUTTON_CLASS =
  "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#e8d8c8] bg-white px-4 py-2.5 text-xs font-semibold text-[#8b717c] transition-colors hover:bg-white hover:text-[#b04350]";

const ACTION_TONE_CLASSES: Record<ActionTone, string> = {
  neutral:
    "border-[#e8d8c8] bg-white text-[#8b717c] hover:border-[#c84a5b]/40 hover:bg-white hover:text-[#b04350]",
  success:
    "border-[#c9dfc6] bg-[#f1f8f0] text-[#4f7a58] hover:border-[#a9cba4] hover:bg-[#e6f2e3]",
  danger:
    "border-[#f0c9c4] bg-[#fff3f1] text-[#ba1a1a] hover:border-[#e3b3ad] hover:bg-[#ffe8e4]",
};

const ACTIVITY_STYLES: Record<
  ActivityKind,
  { icon: string; tone: string }
> = {
  student: { icon: "person", tone: "bg-[#f9e5e2] text-[#b04350]" },
  album: { icon: "photo_library", tone: "bg-[#fdf2e3] text-[#a9752c]" },
  upload: { icon: "cloud_upload", tone: "bg-[#eef5ee] text-[#5d7f5b]" },
  review: { icon: "rate_review", tone: "bg-[#f9e5e2] text-[#b04350]" },
};

function isValidImageSource(value: string) {
  return /^(https?:\/\/|\/|data:image\/)/i.test(value);
}

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "album"
  );
}

function SafeImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    <img
      src={src || "/images/japanese-school.png"}
      alt={alt}
      loading="lazy"
      className={className}
      onError={(event) => {
        event.currentTarget.onerror = null;
        event.currentTarget.src = "/images/japanese-school.png";
      }}
    />
  );
}

function Modal({
  title,
  description,
  onClose,
  children,
  maxWidth = "max-w-2xl",
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4 sm:p-6"
    >
      <motion.button
        type="button"
        aria-label="Tutup dialog"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 cursor-default bg-[#2c1a1d]/45 backdrop-blur-sm"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        className={`relative z-10 my-auto w-full ${maxWidth} overflow-hidden rounded-3xl border border-white bg-[#fffaf5] shadow-[0_40px_120px_-30px_rgba(74,45,64,0.6)]`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#ecdfd2] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="font-serif text-lg font-bold leading-snug text-[#4a3732] sm:text-xl">
              {title}
            </h2>
            {description ? (
              <p className="mt-0.5 text-xs leading-relaxed text-[#9b7b87]">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#e8d8c8] bg-white text-[#8b717c] transition-colors hover:bg-white hover:text-[#b04350]"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </div>

        <div className="max-h-[calc(100dvh-11rem)] overflow-y-auto px-5 py-5 sm:px-6">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

function FormField({
  label,
  htmlFor,
  error,
  required,
  className = "",
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={LABEL_CLASS}>
        {label}
        {required ? <span className="text-[#c84a5b]"> *</span> : null}
      </label>
      {children}
      {error ? (
        <p className="mt-1 text-[10px] font-medium text-[#ba1a1a]">{error}</p>
      ) : null}
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#e8d8c8] bg-white/70 px-3 py-2.5">
      <dt className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#a88895]">
        {label}
      </dt>
      <dd className="mt-0.5 truncate text-xs font-semibold text-[#4a3732]">
        {value}
      </dd>
    </div>
  );
}

function VerificationBadge({ status }: { status: VerificationStatus }) {
  const verified = status === "verified";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] ${
        verified
          ? "border-[#c9dfc6] bg-[#f1f8f0] text-[#4f7a58]"
          : "border-[#f0d9b0] bg-[#fff8ec] text-[#a9752c]"
      }`}
    >
      <span className="material-symbols-outlined text-[13px]">
        {verified ? "verified" : "pending"}
      </span>
      {verified ? "Terverifikasi" : "Menunggu"}
    </span>
  );
}

function AlbumStatusBadge({ status }: { status: AlbumStatus }) {
  const published = status === "published";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] ${
        published
          ? "border-[#c9dfc6] bg-[#f1f8f0] text-[#4f7a58]"
          : "border-[#f0d9b0] bg-[#fff8ec] text-[#a9752c]"
      }`}
    >
      <span className="material-symbols-outlined text-[13px]">
        {published ? "publish" : "edit_note"}
      </span>
      {published ? "Published" : "Draft"}
    </span>
  );
}

function IconAction({
  label,
  icon,
  onClick,
  tone = "neutral",
}: {
  label: string;
  icon: string;
  onClick: () => void;
  tone?: ActionTone;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors ${ACTION_TONE_CLASSES[tone]}`}
    >
      <span className="material-symbols-outlined text-base">{icon}</span>
    </button>
  );
}

function LabelAction({
  label,
  icon,
  onClick,
  tone = "neutral",
}: {
  label: string;
  icon: string;
  onClick: () => void;
  tone?: ActionTone;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold transition-colors ${ACTION_TONE_CLASSES[tone]}`}
    >
      <span className="material-symbols-outlined text-sm">{icon}</span>
      {label}
    </button>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block">
      <span className={DARK_LABEL_CLASS}>{label}</span>
      <span className="relative block">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${DARK_INPUT_CLASS} cursor-pointer appearance-none pr-9 [&>option]:text-[#4a3732]`}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span className="material-symbols-outlined pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-sm text-rose-200/60">
          expand_more
        </span>
      </span>
    </label>
  );
}

function EmptyState({
  icon,
  title,
  description,
  onReset,
}: {
  icon: string;
  title: string;
  description: string;
  onReset: () => void;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-[#dcc3b0] bg-[#fdf6ec]/70 p-8 text-center sm:p-12">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#e8c4c0] bg-[#f9e5e2]">
        <span className="material-symbols-outlined text-2xl text-[#c84a5b]">
          {icon}
        </span>
      </div>
      <h3 className="mt-4 font-mincho text-lg font-bold text-[#4a3732]">
        {title}
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#9d867d]">
        {description}
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-4 py-2.5 text-xs font-bold text-white shadow-[0_10px_25px_-10px_rgba(176,67,80,0.65)] transition-all hover:-translate-y-0.5"
      >
        <span className="material-symbols-outlined text-base">restart_alt</span>
        Reset Filter
      </button>
    </div>
  );
}

function StudentFormModal({
  initial,
  availableClassOptions,
  availableMajorOptions,
  onClose,
  onSubmit,
}: {
  initial: AdminStudent | null;
  availableClassOptions: string[];
  availableMajorOptions: string[];
  onClose: () => void;
  onSubmit: (values: StudentFormValues) => void;
}) {
  const [values, setValues] = useState<StudentFormValues>(() =>
    initial
      ? {
          name: initial.name,
          nisn: initial.nisn,
          classGroup: initial.classGroup,
          major: initial.major,
          role: initial.role,
          quote: initial.quote,
          image: initial.image,
          verification: initial.verification,
        }
      : DEFAULT_STUDENT_FORM,
  );
  const [errors, setErrors] = useState<
    Partial<Record<keyof StudentFormValues, string>>
  >({});

  const update = <K extends keyof StudentFormValues,>(
    key: K,
    value: StudentFormValues[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: Partial<Record<keyof StudentFormValues, string>> = {};

    if (!values.name.trim()) nextErrors.name = "Nama lengkap wajib diisi";
    if (!values.nisn.trim()) nextErrors.nisn = "NPM wajib diisi";
    if (!values.classGroup.trim()) nextErrors.classGroup = "Kelas wajib diisi";
    if (!values.major.trim()) nextErrors.major = "Jurusan wajib diisi";
    if (values.image.trim() && !isValidImageSource(values.image.trim())) {
      nextErrors.image = "Gunakan URL http(s) atau path gambar";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      ...values,
      name: values.name.trim(),
      nisn: values.nisn.trim(),
      classGroup: values.classGroup.trim(),
      major: values.major.trim(),
      role: values.role.trim(),
      quote: values.quote.trim(),
      image: values.image.trim() || "/images/japanese-school.png",
    });
  };

  const preview = values.image.trim() || "/images/japanese-school.png";
  const classOptions = Array.from(
    new Set([...availableClassOptions, values.classGroup]),
  ).filter(Boolean);
  const majorOptions = Array.from(
    new Set([...availableMajorOptions, values.major]),
  ).filter(Boolean);

  return (
    <Modal
      title={initial ? "Edit Profil Mahasiswa" : "Tambah Mahasiswa"}
      description="Lengkapi data anggota angkatan. Perubahan disimpan pada state lokal admin."
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="flex flex-col gap-4 rounded-2xl border border-[#ecdfd2] bg-white/60 p-4 sm:flex-row sm:items-center">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-md">
            <SafeImage
              src={preview}
              alt="Pratinjau avatar mahasiswa"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#a88895]">
              Pratinjau Avatar
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#8b717c]">
              Tempel URL foto beresolusi tinggi. Kosongkan untuk memakai gambar
              bawaan.
            </p>
          </div>
          <VerificationBadge status={values.verification} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Nama Lengkap"
            htmlFor="student-name"
            required
            error={errors.name}
            className="sm:col-span-2"
          >
            <input
              id="student-name"
              type="text"
              value={values.name}
              onChange={(event) => update("name", event.target.value)}
              placeholder="Nama lengkap mahasiswa"
              className={INPUT_CLASS}
            />
          </FormField>

          <FormField
            label="NPM"
            htmlFor="student-nisn"
            required
            error={errors.nisn}
          >
            <input
              id="student-nisn"
              type="text"
              value={values.nisn}
              onChange={(event) => update("nisn", event.target.value)}
              placeholder="202343502006"
              className={INPUT_CLASS}
            />
          </FormField>

          <FormField
            label="Kelas"
            htmlFor="student-class"
            required
            error={errors.classGroup}
          >
            <span className="relative block">
              <select
                id="student-class"
                value={values.classGroup}
                onChange={(event) =>
                  update("classGroup", event.target.value)
                }
                className={`${INPUT_CLASS} cursor-pointer appearance-none pr-9`}
              >
                {classOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <span className="material-symbols-outlined pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-sm text-[#b5766a]">
                expand_more
              </span>
            </span>
          </FormField>

          <FormField
            label="Jurusan"
            htmlFor="student-major"
            required
            error={errors.major}
          >
            <span className="relative block">
              <select
                id="student-major"
                value={values.major}
                onChange={(event) => update("major", event.target.value)}
                className={`${INPUT_CLASS} cursor-pointer appearance-none pr-9`}
              >
                {majorOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <span className="material-symbols-outlined pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-sm text-[#b5766a]">
                expand_more
              </span>
            </span>
          </FormField>

          <FormField label="Peran / Spesialisasi" htmlFor="student-role">
            <input
              id="student-role"
              type="text"
              value={values.role}
              onChange={(event) => update("role", event.target.value)}
              placeholder="UI / UX Designer"
              className={INPUT_CLASS}
            />
          </FormField>

          <FormField
            label="Status Verifikasi"
            htmlFor="student-verification"
          >
            <span className="relative block">
              <select
                id="student-verification"
                value={values.verification}
                onChange={(event) =>
                  update(
                    "verification",
                    event.target.value as VerificationStatus,
                  )
                }
                className={`${INPUT_CLASS} cursor-pointer appearance-none pr-9`}
              >
                {VERIFICATION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <span className="material-symbols-outlined pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-sm text-[#b5766a]">
                expand_more
              </span>
            </span>
          </FormField>

          <FormField
            label="URL Foto"
            htmlFor="student-image"
            error={errors.image}
            className="sm:col-span-2"
          >
            <input
              id="student-image"
              type="text"
              value={values.image}
              onChange={(event) => update("image", event.target.value)}
              placeholder="https://... atau /images/foto.jpg"
              className={INPUT_CLASS}
            />
          </FormField>

          <div className="sm:col-span-2">
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <label htmlFor="student-quote" className={LABEL_CLASS}>
                Kutipan Kelulusan
              </label>
              <span className="text-[10px] text-[#b19aa4]">
                {values.quote.length}/240
              </span>
            </div>
            <textarea
              id="student-quote"
              rows={3}
              maxLength={240}
              value={values.quote}
              onChange={(event) => update("quote", event.target.value)}
              placeholder="Tulis kutipan kelulusan yang hangat..."
              className={`${INPUT_CLASS} resize-none leading-relaxed`}
            />
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-[#ecdfd2] pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className={SECONDARY_BUTTON_CLASS}
          >
            Batal
          </button>
          <button type="submit" className={PRIMARY_BUTTON_CLASS}>
            <span className="relative z-10 material-symbols-outlined text-base">
              save
            </span>
            <span className="relative z-10">
              {initial ? "Simpan Perubahan" : "Tambah Mahasiswa"}
            </span>
          </button>
        </div>
      </form>
    </Modal>
  );
}

function StudentViewModal({
  student,
  onClose,
  onEdit,
}: {
  student: AdminStudent;
  onClose: () => void;
  onEdit: (student: AdminStudent) => void;
}) {
  return (
    <Modal
      title="Profil Mahasiswa"
      description="Pratinjau data anggota angkatan sebelum atau sesudah verifikasi."
      onClose={onClose}
      maxWidth="max-w-xl"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <SafeImage
          src={student.image}
          alt={student.name}
          className="h-20 w-20 shrink-0 rounded-2xl border-4 border-white object-cover shadow-md"
        />
        <div className="min-w-0">
          <h3 className="text-lg font-bold leading-snug text-[#4a3732]">
            {student.name}
          </h3>
          <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-[#a88895]">
            {student.role || "Belum ada peran"}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <VerificationBadge status={student.verification} />
            <span className="rounded-full border border-[#e8c4c0] bg-[#f9e5e2] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#b04350]">
              {student.classGroup}
            </span>
          </div>
        </div>
      </div>

      <div className="relative mt-5 rounded-2xl border border-[#ecdfd2] bg-white/60 p-4">
        <span className="material-symbols-outlined absolute right-3 top-2 text-lg text-rose-200">
          format_quote
        </span>
        <p className="pr-5 text-sm italic leading-relaxed text-[#7b5b68]">
          {student.quote || "Belum ada kutipan kelulusan."}
        </p>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3">
        <InfoItem label="NPM" value={student.nisn} />
        <InfoItem label="Kelas" value={student.classGroup} />
        <InfoItem label="Jurusan" value={student.major} />
        <InfoItem
          label="Status"
          value={
            student.verification === "verified"
              ? "Terverifikasi"
              : "Menunggu verifikasi"
          }
        />
      </dl>

      <div className="mt-5 flex justify-end gap-2 border-t border-[#ecdfd2] pt-4">
        <button type="button" onClick={onClose} className={SECONDARY_BUTTON_CLASS}>
          Tutup
        </button>
        <button
          type="button"
          onClick={() => onEdit(student)}
          className={PRIMARY_BUTTON_CLASS}
        >
          <span className="relative z-10 material-symbols-outlined text-base">
            edit
          </span>
          <span className="relative z-10">Edit Profil</span>
        </button>
      </div>
    </Modal>
  );
}

function AlbumFormModal({
  initial,
  onClose,
  onSubmit,
  albumCategories,
  students,
}: {
  initial: AdminAlbum | null;
  onClose: () => void;
  onSubmit: (values: AlbumFormValues) => void;
  albumCategories: string[];
  students: AdminStudent[];
}) {
  const [values, setValues] = useState<AlbumFormValues>(() =>
    initial
      ? {
          title: initial.title,
          category: initial.category as AlbumCategory,
          dateISO: initial.dateISO,
          location: initial.location,
          description: initial.description,
          cover: initial.cover,
          photos: initial.photos.map((photo) => ({
            url: photo.src,
            caption: photo.caption,
          })),
          contributorIds: initial.contributorIds,
          status: initial.status,
          featured: initial.featured,
        }
      : DEFAULT_ALBUM_FORM,
  );
  const [errors, setErrors] = useState<
    Partial<Record<keyof AlbumFormValues, string>>
  >({});

  const update = <K extends keyof AlbumFormValues,>(
    key: K,
    value: AlbumFormValues[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const coverInputRef = useRef<HTMLInputElement>(null);
  const albumPhotosInputRef = useRef<HTMLInputElement>(null);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  async function uploadToAlbumBucket(
    file: File,
    folder: "covers" | "albums",
  ): Promise<string> {
    const supabase = createBrowserClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Sesi berakhir, silakan masuk lagi sebagai admin");
    const path = `${folder}/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage
      .from("album-photos")
      .upload(path, file);
    if (error) throw error;
    return supabase.storage.from("album-photos").getPublicUrl(path).data
      .publicUrl;
  }

  const handleCoverFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrors((current) => ({
        ...current,
        cover: "Pilih berkas gambar JPG atau PNG",
      }));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrors((current) => ({
        ...current,
        cover: "Ukuran cover maksimal 10 MB",
      }));
      return;
    }
    setUploadingCover(true);
    try {
      const url = await uploadToAlbumBucket(file, "covers");
      update("cover", url);
    } catch (error) {
      setErrors((current) => ({
        ...current,
        cover:
          error instanceof Error
            ? `Gagal mengunggah cover: ${error.message}`
            : "Gagal mengunggah cover",
      }));
    } finally {
      setUploadingCover(false);
    }
  };

  const handleAlbumPhotos = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (selected.length === 0) return;
    const valid = selected.filter(
      (file) =>
        file.type.startsWith("image/") && file.size <= 10 * 1024 * 1024,
    );
    const rejected = selected.length - valid.length;
    if (valid.length === 0) {
      setErrors((current) => ({
        ...current,
        photos: "Pilih berkas gambar JPG/PNG maksimal 10 MB per file",
      }));
      return;
    }
    setUploadingPhotos(true);
    try {
      const uploaded: { url: string; caption: string }[] = [];
      for (const file of valid) {
        const url = await uploadToAlbumBucket(file, "albums");
        uploaded.push({ url, caption: "" });
      }
      setValues((current) => ({
        ...current,
        photos: [...current.photos, ...uploaded],
      }));
      setErrors((current) => ({
        ...current,
        photos:
          rejected > 0
            ? `${rejected} berkas dilewati (bukan gambar atau >10 MB)`
            : undefined,
      }));
    } catch (error) {
      setErrors((current) => ({
        ...current,
        photos:
          error instanceof Error
            ? `Gagal mengunggah foto: ${error.message}`
            : "Gagal mengunggah foto",
      }));
    } finally {
      setUploadingPhotos(false);
    }
  };

  const removePhoto = (index: number) => {
    setValues((current) => ({
      ...current,
      photos: current.photos.filter((_, i) => i !== index),
    }));
  };

  const updatePhotoCaption = (index: number, caption: string) => {
    setValues((current) => ({
      ...current,
      photos: current.photos.map((photo, i) =>
        i === index ? { ...photo, caption } : photo,
      ),
    }));
  };

  const toggleContributor = (studentId: string) => {
    setValues((current) => ({
      ...current,
      contributorIds: current.contributorIds.includes(studentId)
        ? current.contributorIds.filter((id) => id !== studentId)
        : [...current.contributorIds, studentId],
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: Partial<Record<keyof AlbumFormValues, string>> = {};

    if (!values.title.trim()) nextErrors.title = "Judul album wajib diisi";
    if (!values.dateISO) nextErrors.dateISO = "Tanggal wajib dipilih";
    if (!values.location.trim()) nextErrors.location = "Lokasi wajib diisi";
    if (!values.description.trim()) {
      nextErrors.description = "Deskripsi wajib diisi";
    }
    if (values.cover.trim() && !isValidImageSource(values.cover.trim())) {
      nextErrors.cover = "Gunakan URL http(s) atau path gambar";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      ...values,
      title: values.title.trim(),
      location: values.location.trim(),
      description: values.description.trim(),
      cover: values.cover.trim(),
    });
  };

  const coverPreview = values.cover.trim() || "/images/japanese-school.png";

  return (
    <Modal
      title={initial ? "Edit Album" : "Buat Album"}
      description="Susun album kegiatan dan atur status publikasinya untuk halaman album angkatan."
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="overflow-hidden rounded-2xl border border-[#ecdfd2] bg-white">
          <div className="relative h-36 w-full bg-[#f2e4d7] sm:h-40">
            <SafeImage
              src={coverPreview}
              alt="Pratinjau cover album"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2c1a1d]/70 via-transparent to-transparent" />
            <span className="absolute left-3 top-3 rounded-full border border-white/50 bg-white/85 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#b04350] backdrop-blur-md">
              {values.category}
            </span>
            {values.featured ? (
              <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-[#f0d9b0] bg-[#fff8ec]/95 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#a9752c] backdrop-blur-md">
                <span className="material-symbols-outlined text-[13px]">
                  star
                </span>
                Featured
              </span>
            ) : null}
            <span className="absolute bottom-3 left-3 right-3 truncate font-mincho text-base font-bold text-white">
              {values.title.trim() || "Judul album baru"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <p className="text-[10px] leading-relaxed text-[#9b7b87]">
              Pratinjau cover album
            </p>
            <AlbumStatusBadge status={values.status} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Judul Album"
            htmlFor="album-title"
            required
            error={errors.title}
            className="sm:col-span-2"
          >
            <input
              id="album-title"
              type="text"
              value={values.title}
              onChange={(event) => update("title", event.target.value)}
              placeholder="TA, Sidang & Wisuda (Segera Hadir)"
              className={INPUT_CLASS}
            />
          </FormField>

          <FormField label="Kategori" htmlFor="album-category" required>
            <span className="relative block">
              <select
                id="album-category"
                value={values.category}
                onChange={(event) =>
                  update("category", event.target.value as AlbumCategory)
                }
                className={`${INPUT_CLASS} cursor-pointer appearance-none pr-9`}
              >
                {albumCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <span className="material-symbols-outlined pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-sm text-[#b5766a]">
                expand_more
              </span>
            </span>
          </FormField>

          <FormField
            label="Tanggal"
            htmlFor="album-date"
            required
            error={errors.dateISO}
          >
            <input
              id="album-date"
              type="date"
              value={values.dateISO}
              onChange={(event) => update("dateISO", event.target.value)}
              className={INPUT_CLASS}
            />
          </FormField>

          <FormField
            label="Lokasi"
            htmlFor="album-location"
            required
            error={errors.location}
          >
            <input
              id="album-location"
              type="text"
              value={values.location}
              onChange={(event) => update("location", event.target.value)}
              placeholder="Gedung Serbaguna Sakura"
              className={INPUT_CLASS}
            />
          </FormField>

          <FormField label="Status Publikasi" htmlFor="album-status">
            <span className="relative block">
              <select
                id="album-status"
                value={values.status}
                onChange={(event) =>
                  update("status", event.target.value as AlbumStatus)
                }
                className={`${INPUT_CLASS} cursor-pointer appearance-none pr-9`}
              >
                {ALBUM_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <span className="material-symbols-outlined pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-sm text-[#b5766a]">
                expand_more
              </span>
            </span>
          </FormField>

          <div>
            <span className={LABEL_CLASS}>Album Pilihan</span>
            <button
              type="button"
              role="switch"
              aria-checked={values.featured}
              onClick={() => update("featured", !values.featured)}
              className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                values.featured
                  ? "border-[#e8c4c0] bg-white/60"
                  : "border-[#e8d8c8] bg-white/85"
              }`}
            >
              <span className="flex items-center gap-2 text-xs font-semibold text-[#4a2f3b]">
                <span
                  className={`material-symbols-outlined text-base ${
                    values.featured ? "text-[#c98a2e]" : "text-[#b19aa4]"
                  }`}
                >
                  star
                </span>
                {values.featured ? "Featured aktif" : "Jadikan featured"}
              </span>
              <span
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  values.featured ? "bg-[#b04350]" : "bg-[#e5d5cc]"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                    values.featured ? "translate-x-[22px]" : "translate-x-0.5"
                  }`}
                />
              </span>
            </button>
          </div>

          <FormField
            label="Cover Album"
            htmlFor="album-cover"
            error={errors.cover}
            className="sm:col-span-2"
          >
            <div className="flex gap-2">
              <input
                id="album-cover"
                type="text"
                value={values.cover}
                onChange={(event) => update("cover", event.target.value)}
                placeholder="Unggah file atau tempel URL https://... / /images/cover.jpg"
                className={`${INPUT_CLASS} min-w-0 flex-1`}
              />
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                disabled={uploadingCover}
                className="shine-btn inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-sm">
                  photo_camera
                </span>
                {uploadingCover ? "Mengunggah..." : "Unggah Cover"}
              </button>
            </div>
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => void handleCoverFile(event)}
            />
          </FormField>

          <FormField
            label="Foto Album"
            htmlFor="album-photos"
            error={errors.photos}
            className="sm:col-span-2"
          >
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => albumPhotosInputRef.current?.click()}
                  disabled={uploadingPhotos}
                  className="shine-btn inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#b04350] to-[#d2727c] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-sm">
                    photo_library
                  </span>
                  {uploadingPhotos ? "Mengunggah..." : "Tambah Foto"}
                </button>
                <span className="text-[11px] text-[#9b7b87]">
                  {values.photos.length} foto terpilih • JPG/PNG maks 10 MB
                  per file
                </span>
              </div>
              <input
                id="album-photos"
                ref={albumPhotosInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(event) => void handleAlbumPhotos(event)}
              />
              {values.photos.length > 0 ? (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {values.photos.map((photo, index) => (
                    <div
                      key={`${photo.url}-${index}`}
                      className="overflow-hidden rounded-xl border border-[#ecdfd2] bg-white"
                    >
                      <SafeImage
                        src={photo.url}
                        alt={photo.caption || `Foto album ${index + 1}`}
                        className="aspect-[4/3] w-full object-cover"
                      />
                      <div className="flex items-center gap-1.5 p-2">
                        <input
                          value={photo.caption}
                          onChange={(event) =>
                            updatePhotoCaption(index, event.target.value)
                          }
                          placeholder="Caption (opsional)"
                          aria-label={`Caption foto ${index + 1}`}
                          className="min-w-0 flex-1 rounded-lg border border-[#ecdfd2] px-2 py-1.5 text-xs text-[#4a3732] outline-none focus:border-rose-300"
                        />
                        <button
                          type="button"
                          onClick={() => removePhoto(index)}
                          aria-label={`Hapus foto ${index + 1}`}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#b04350] transition hover:bg-white"
                        >
                          <span className="material-symbols-outlined text-sm">
                            delete
                          </span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-[11px] text-[#9b7b87]">
                  Belum ada foto. Unggah foto kegiatan album ini di sini.
                </p>
              )}
            </div>
          </FormField>

          <FormField
            label="Kontributor Dokumentasi"
            htmlFor="album-contributors"
            className="sm:col-span-2"
          >
            <div>
              <div
                id="album-contributors"
                className="max-h-44 space-y-1 overflow-y-auto rounded-xl border border-[#ecdfd2] bg-white p-2"
              >
                {students.length > 0 ? (
                  students.map((student) => (
                    <label
                      key={student.id}
                      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-[#4a3732] transition hover:bg-white"
                    >
                      <input
                        type="checkbox"
                        checked={values.contributorIds.includes(student.id)}
                        onChange={() => toggleContributor(student.id)}
                        className="h-4 w-4 shrink-0 accent-[#c84a5b]"
                      />
                      <span className="min-w-0 flex-1 truncate">
                        {student.name}
                      </span>
                      <span className="shrink-0 text-[11px] text-[#9b7b87]">
                        NPM {student.nisn}
                      </span>
                    </label>
                  ))
                ) : (
                  <p className="px-2 py-1.5 text-[11px] text-[#9b7b87]">
                    Belum ada data mahasiswa.
                  </p>
                )}
              </div>
              <p className="mt-2 text-[11px] text-[#9b7b87]">
                {values.contributorIds.length} orang dipilih • nama terpilih
                tampil sebagai kredit di halaman detail album.
              </p>
            </div>
          </FormField>

          <FormField
            label="Deskripsi"
            htmlFor="album-description"
            required
            error={errors.description}
            className="sm:col-span-2"
          >
            <textarea
              id="album-description"
              rows={3}
              value={values.description}
              onChange={(event) => update("description", event.target.value)}
              placeholder="Ceritakan momen dan suasana album ini..."
              className={`${INPUT_CLASS} resize-none leading-relaxed`}
            />
          </FormField>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-[#ecdfd2] pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className={SECONDARY_BUTTON_CLASS}
          >
            Batal
          </button>
          <button type="submit" className={PRIMARY_BUTTON_CLASS}>
            <span className="relative z-10 material-symbols-outlined text-base">
              save
            </span>
            <span className="relative z-10">
              {initial ? "Simpan Perubahan" : "Buat Album"}
            </span>
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ConfirmDeleteModal({
  title,
  description,
  confirmLabel,
  onClose,
  onConfirm,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal
      title={title}
      description="Tindakan ini hanya berlaku pada data lokal admin."
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <div className="flex items-start gap-3 rounded-2xl border border-[#f0c9c4] bg-[#fff3f1] p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#ba1a1a] shadow-sm">
          <span className="material-symbols-outlined text-lg">
            delete_forever
          </span>
        </span>
        <p className="text-xs leading-relaxed text-[#7a2a25]">{description}</p>
      </div>

      <div className="mt-5 flex justify-end gap-2">
        <button type="button" onClick={onClose} className={SECONDARY_BUTTON_CLASS}>
          Batal
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#ba1a1a] px-4 py-2.5 text-xs font-bold text-white shadow-[0_10px_25px_-10px_rgba(186,26,26,0.6)] transition-all hover:-translate-y-0.5 hover:bg-[#a31616] active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-base">delete</span>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

function QuickAction({
  icon,
  title,
  description,
  onClick,
}: {
  icon: string;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] px-3.5 py-3 text-left transition-all hover:-translate-y-0.5 hover:border-rose-300/40 hover:bg-white/[0.09] hover:shadow-sm"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-rose-200 transition-colors group-hover:bg-[#b04350] group-hover:text-white">
        <span className="material-symbols-outlined text-lg">{icon}</span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-bold text-white">{title}</span>
        <span className="block text-[10px] text-rose-100/45">{description}</span>
      </span>
      <span className="material-symbols-outlined text-base text-rose-200/40 transition-transform group-hover:translate-x-0.5 group-hover:text-pink-200">
        arrow_forward
      </span>
    </button>
  );
}

function DashboardModule({
  students,
  albums,
  activities,
  mediaStorage,
  onAddStudent,
  onCreateAlbum,
  onReview,
}: {
  students: AdminStudent[];
  albums: AdminAlbum[];
  activities: {
    id: string;
    kind: ActivityKind;
    title: string;
    detail: string;
    time: string;
  }[];
  mediaStorage: {
    usedMb: number;
    quotaMb: number;
    photoMb: number;
    documentMb: number;
  };
  onAddStudent: () => void;
  onCreateAlbum: () => void;
  onReview: () => void;
}) {
  const verifiedCount = students.filter(
    (student) => student.verification === "verified",
  ).length;
  const pendingCount = students.length - verifiedCount;
  const publishedCount = albums.filter(
    (album) => album.status === "published",
  ).length;
  const draftCount = albums.length - publishedCount;
  const totalPhotos = albums.reduce((total, album) => total + album.photoCount, 0);
  const reviewCount = pendingCount + draftCount;
  const verifiedPercent = students.length
    ? Math.round((verifiedCount / students.length) * 100)
    : 0;
  const storagePercent = Math.min(
    100,
    Math.round((mediaStorage.usedMb / mediaStorage.quotaMb) * 100),
  );
  const remainingMb = Math.max(
    0,
    mediaStorage.quotaMb - mediaStorage.usedMb,
  );

  const stats = [
    {
      icon: "groups",
      label: "Total Mahasiswa",
      value: String(students.length),
      note: "Kelas R71",
    },
    {
      icon: "verified",
      label: "Profil Terverifikasi",
      value: String(verifiedCount),
      note: `${verifiedPercent}% dari katalog`,
    },
    {
      icon: "photo_library",
      label: "Total Album",
      value: String(albums.length),
      note: `${publishedCount} published`,
    },
    {
      icon: "collections",
      label: "Total Foto",
      value: totalPhotos.toLocaleString("id-ID"),
      note: "Terarsip di album",
    },
    {
      icon: "rate_review",
      label: "Konten Perlu Review",
      value: String(reviewCount),
      note: `${pendingCount} profil • ${draftCount} draft`,
    },
  ];

  const storageLegend = [
    {
      label: "Foto terunggah",
      value: mediaStorage.photoMb,
      color: "bg-[#b04350]",
    },
    {
      label: "Dokumen",
      value: mediaStorage.documentMb,
      color: "bg-[#d9bda9]",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="card-lift rounded-2xl border border-white/10 bg-[#2c151f]/70 p-4 shadow-[0_25px_70px_-35px_rgba(0,0,0,0.8)] backdrop-blur-md hover:border-rose-300/30"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#b04350] to-[#d2727c] text-white shadow-md">
                <span className="material-symbols-outlined text-[18px]">
                  {stat.icon}
                </span>
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#e782a5]" />
            </div>
            <p className="mt-3 text-2xl font-bold leading-none text-white">
              {stat.value}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-rose-200/50">
              {stat.label}
            </p>
            <p className="mt-0.5 text-[10px] text-pink-200/50">{stat.note}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-3xl border border-white/10 bg-[#2c151f]/70 p-5 shadow-[0_25px_70px_-35px_rgba(0,0,0,0.8)] backdrop-blur-md sm:p-6 xl:col-span-2">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <h2 className="text-lg font-bold text-white">
                Aktivitas Terbaru
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-rose-100/50">
                Jejak perubahan terakhir di ruang panitia buku tahunan.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#c9dfc6] bg-[#f1f8f0] px-3 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#4f7a58]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#6f9a6b]" />
              Live log
            </span>
          </div>

          <ul className="mt-4 divide-y divide-white/10">
            {activities.map((activity) => {
              const style = ACTIVITY_STYLES[activity.kind];

              return (
                <li
                  key={activity.id}
                  className="flex gap-3 px-1 py-3 transition-colors hover:bg-white/[0.04]"
                >
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${style.tone}`}
                  >
                    <span className="material-symbols-outlined text-lg">
                      {style.icon}
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-white">
                      {activity.title}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-rose-100/45">
                      {activity.detail}
                    </p>
                  </div>
                  <span className="shrink-0 text-[9px] uppercase tracking-[0.1em] text-rose-200/35">
                    {activity.time}
                  </span>
                </li>
              );
            })}
          </ul>

          <p className="mt-2 flex items-center gap-1.5 border-t border-white/10 pt-3 text-[10px] text-rose-100/40">
            <span className="material-symbols-outlined text-sm text-[#c84a5b]">
              history
            </span>
            Aktivitas disimpan otomatis selama sesi admin berlangsung.
          </p>
        </div>

        <div className="flex flex-col gap-5">
          <div className="rounded-3xl border border-white/10 bg-[#2c151f]/70 p-5 shadow-[0_25px_70px_-35px_rgba(0,0,0,0.8)] backdrop-blur-md">
            <h2 className="text-lg font-bold text-white">Aksi Cepat</h2>
            <p className="mt-1 text-xs leading-relaxed text-rose-100/50">
              Langkah singkat untuk mengelola arsip angkatan.
            </p>
            <div className="mt-4 space-y-2">
              <QuickAction
                icon="person_add"
                title="Tambah Mahasiswa"
                description="Daftarkan profil anggota baru"
                onClick={onAddStudent}
              />
              <QuickAction
                icon="create_new_folder"
                title="Buat Album"
                description="Susun dokumentasi kegiatan"
                onClick={onCreateAlbum}
              />
              <QuickAction
                icon="rate_review"
                title="Review Konten"
                description="Periksa profil yang menunggu"
                onClick={onReview}
              />
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#2c151f]/70 p-5 shadow-[0_25px_70px_-35px_rgba(0,0,0,0.8)] backdrop-blur-md">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Penyimpanan Media
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-rose-100/50">
                  {formatStorage(mediaStorage.usedMb)} dari{" "}
                  {formatStorage(mediaStorage.quotaMb)} terpakai
                </p>
              </div>
              <span className="rounded-full border border-[#e8c4c0] bg-[#f9e5e2] px-2.5 py-1 text-[10px] font-bold text-[#b04350]">
                {storagePercent}%
              </span>
            </div>

            <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#b04350] to-[#d2727c] transition-[width] duration-500"
                style={{ width: `${Math.max(storagePercent, 2)}%` }}
              />
            </div>

            <div className="mt-4 space-y-2">
              {storageLegend.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 text-[10px]"
                >
                  <span className="flex items-center gap-2 text-rose-100/55">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${item.color}`}
                    />
                    {item.label}
                  </span>
                  <span className="font-semibold text-rose-50/85">
                    {formatStorage(item.value)}
                  </span>
                </div>
              ))}
            </div>

            <p className="mt-3 flex items-center gap-1.5 border-t border-white/10 pt-3 text-[10px] text-rose-100/40">
              <span className="material-symbols-outlined text-sm text-[#c84a5b]">
                cloud_done
              </span>
              Sisa {formatStorage(remainingMb)} untuk dokumentasi baru.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

type StudentsModuleProps = {
  students: AdminStudent[];
  total: number;
  query: string;
  onQueryChange: (value: string) => void;
  classFilter: string;
  onClassFilterChange: (value: string) => void;
  majorFilter: string;
  onMajorFilterChange: (value: string) => void;
  verificationFilter: "all" | VerificationStatus;
  onVerificationFilterChange: (value: "all" | VerificationStatus) => void;
  sort: StudentSortKey;
  onSortChange: (value: StudentSortKey) => void;
  onResetFilters: () => void;
  onCreate: () => void;
  onView: (student: AdminStudent) => void;
  onEdit: (student: AdminStudent) => void;
  onToggleVerification: (student: AdminStudent) => void;
  onDelete: (student: AdminStudent) => void;
  classOptions: { value: string; label: string }[];
  majorOptions: { value: string; label: string }[];
};

function StudentsModule({
  students,
  total,
  query,
  onQueryChange,
  classFilter,
  onClassFilterChange,
  majorFilter,
  onMajorFilterChange,
  verificationFilter,
  onVerificationFilterChange,
  sort,
  onSortChange,
  onResetFilters,
  onCreate,
  onView,
  onEdit,
  onToggleVerification,
  onDelete,
  classOptions,
  majorOptions,
}: StudentsModuleProps) {
  const verificationOptions = [
    { value: "all", label: "Semua Status" },
    ...VERIFICATION_OPTIONS.map((option) => ({
      value: option.value,
      label: option.label,
    })),
  ];

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-rose-300/25 bg-rose-300/10 px-3 py-1 text-rose-100 shadow-sm backdrop-blur-md">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#e782a5]" />
            <span className="text-[9px] font-bold uppercase tracking-[0.18em]">
              Data Angkatan
            </span>
          </span>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-white">
            Kelola{" "}
            <span className="font-serif italic text-rose-200">Mahasiswa.</span>
          </h2>
          <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-rose-100/55 sm:text-sm">
            Tambah, verifikasi, dan perbarui profil anggota angkatan. Semua
            perubahan tersimpan pada state lokal admin.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreate}
          className={`${PRIMARY_BUTTON_CLASS} self-start`}
        >
          <span className="relative z-10 material-symbols-outlined text-base">
            person_add
          </span>
          <span className="relative z-10">Tambah Mahasiswa</span>
        </button>
      </div>

      <div className="mt-5 rounded-3xl border border-white/10 bg-[#2c151f]/70 p-4 shadow-[0_25px_70px_-35px_rgba(0,0,0,0.8)] backdrop-blur-md sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-6">
          <label className="block sm:col-span-2 xl:col-span-2">
            <span className="mb-1 block text-[9px] font-bold uppercase tracking-[0.14em] text-rose-200/50">
              Cari Mahasiswa
            </span>
            <span className="relative block">
              <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base text-rose-200/50">
                search
              </span>
              <input
                type="text"
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder="Nama atau NPM..."
                className={`${DARK_INPUT_CLASS} pl-9 pr-9`}
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => onQueryChange("")}
                  aria-label="Hapus pencarian"
                  className="absolute right-2.5 top-1/2 flex -translate-y-1/2 cursor-pointer items-center text-rose-200/50 transition-colors hover:text-pink-200"
                >
                  <span className="material-symbols-outlined text-sm">
                    close
                  </span>
                </button>
              ) : null}
            </span>
          </label>

          <FilterSelect
            label="Kelas"
            value={classFilter}
            onChange={onClassFilterChange}
            options={classOptions}
          />
          <FilterSelect
            label="Jurusan"
            value={majorFilter}
            onChange={onMajorFilterChange}
            options={majorOptions}
          />
          <FilterSelect
            label="Verifikasi"
            value={verificationFilter}
            onChange={(value) =>
              onVerificationFilterChange(value as "all" | VerificationStatus)
            }
            options={verificationOptions}
          />
          <FilterSelect
            label="Urutkan"
            value={sort}
            onChange={(value) => onSortChange(value as StudentSortKey)}
            options={STUDENT_SORT_OPTIONS}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
          <p className="text-[11px] text-rose-100/45">
            Menampilkan{" "}
            <strong className="font-semibold text-pink-200">
              {students.length}
            </strong>{" "}
            dari {total} mahasiswa
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-[10px] font-semibold text-rose-100/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <span className="material-symbols-outlined text-sm">
              restart_alt
            </span>
            Reset Filter
          </button>
        </div>
      </div>

      {students.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon="search_off"
            title="Mahasiswa tidak ditemukan"
            description="Coba kata kunci lain atau kembalikan filter untuk melihat seluruh anggota angkatan."
            onReset={onResetFilters}
          />
        </div>
      ) : (
        <>
          <div className="mt-4 hidden overflow-hidden rounded-2xl border border-[#e8d8c8] bg-[#fdf6ec] shadow-[0_18px_50px_-30px_rgba(90,55,40,0.5)] md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead className="bg-[#f6ebdd]">
                  <tr className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#a88895]">
                    <th scope="col" className="px-4 py-3">
                      Mahasiswa
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Identitas
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Status
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ecdfd2]">
                  {students.map((student, index) => {
                    const verified = student.verification === "verified";

                    return (
                      <motion.tr
                        key={student.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.25,
                          delay: Math.min(index, 11) * 0.03,
                        }}
                        className="bg-white/55 transition-colors hover:bg-white"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <SafeImage
                              src={student.image}
                              alt={student.name}
                              className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-white"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[#4a3732]">
                                {student.name}
                              </p>
                              <p className="max-w-[16rem] truncate text-[10px] text-[#a88895]">
                                {student.role || "Belum ada peran"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-[11px] font-semibold text-[#654c57]">
                            {student.nisn}
                          </p>
                          <p className="text-[10px] text-[#a88895]">
                            {student.classGroup} • {student.major}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <VerificationBadge status={student.verification} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <IconAction
                              label="Lihat profil"
                              icon="visibility"
                              onClick={() => onView(student)}
                            />
                            <IconAction
                              label="Edit profil"
                              icon="edit"
                              onClick={() => onEdit(student)}
                            />
                            <IconAction
                              label={
                                verified
                                  ? "Batalkan verifikasi"
                                  : "Verifikasi profil"
                              }
                              icon={verified ? "unpublished" : "verified"}
                              tone={verified ? "neutral" : "success"}
                              onClick={() => onToggleVerification(student)}
                            />
                            <IconAction
                              label="Hapus mahasiswa"
                              icon="delete"
                              tone="danger"
                              onClick={() => onDelete(student)}
                            />
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 space-y-3 md:hidden">
            {students.map((student) => {
              const verified = student.verification === "verified";

              return (
                <article
                  key={student.id}
                  className="rounded-2xl border border-[#e8d8c8] bg-white/85 p-4 shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <SafeImage
                      src={student.image}
                      alt={student.name}
                      className="h-12 w-12 shrink-0 rounded-2xl object-cover ring-2 ring-white"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#4a3732]">
                        {student.name}
                      </p>
                      <p className="truncate text-[10px] uppercase tracking-[0.12em] text-[#a88895]">
                        {student.role || "Belum ada peran"}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <VerificationBadge status={student.verification} />
                        <span className="rounded-full border border-[#e8c4c0] bg-[#f9e5e2] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#b04350]">
                          {student.classGroup}
                        </span>
                      </div>
                    </div>
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-2">
                    <InfoItem label="NPM" value={student.nisn} />
                    <InfoItem label="Jurusan" value={student.major} />
                  </dl>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <LabelAction
                      label="Lihat"
                      icon="visibility"
                      onClick={() => onView(student)}
                    />
                    <LabelAction
                      label="Edit"
                      icon="edit"
                      onClick={() => onEdit(student)}
                    />
                    <LabelAction
                      label={verified ? "Unverifikasi" : "Verifikasi"}
                      icon={verified ? "unpublished" : "verified"}
                      tone={verified ? "neutral" : "success"}
                      onClick={() => onToggleVerification(student)}
                    />
                    <LabelAction
                      label="Hapus"
                      icon="delete"
                      tone="danger"
                      onClick={() => onDelete(student)}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function AlbumCard({
  album,
  onEdit,
  onDelete,
  onToggleStatus,
  onToggleFeatured,
}: {
  album: AdminAlbum;
  onEdit: (album: AdminAlbum) => void;
  onDelete: (album: AdminAlbum) => void;
  onToggleStatus: (album: AdminAlbum) => void;
  onToggleFeatured: (album: AdminAlbum) => void;
}) {
  return (
    <article className="card-lift group flex flex-col overflow-hidden rounded-2xl border border-[#e8d8c8] bg-[#fdf6ec]/90 shadow-[0_18px_45px_-28px_rgba(90,55,40,0.55)] hover:border-[#c84a5b]/35">
      <div className="relative aspect-[16/10] overflow-hidden">
        <SafeImage
          src={album.cover}
          alt={album.title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2c1a1d]/85 via-[#2c1a1d]/10 to-transparent" />

        <span className="absolute left-3 top-3 rounded-full border border-white/50 bg-white/85 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#b04350] backdrop-blur-md">
          {album.category}
        </span>

        <div className="absolute right-3 top-3 flex flex-col items-end gap-1.5">
          <AlbumStatusBadge status={album.status} />
          {album.featured ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#f0d9b0] bg-[#fff8ec]/95 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#a9752c] backdrop-blur-md">
              <span className="material-symbols-outlined text-[13px]">
                star
              </span>
              Featured
            </span>
          ) : null}
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
          <span className="font-mincho text-sm tracking-[0.2em] text-pink-100/85">
            {album.jp}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#2c1a1d]/55 px-2.5 py-1 text-[9px] font-semibold text-white/85 backdrop-blur-md">
            <span className="material-symbols-outlined text-[12px]">
              photo_library
            </span>
            {album.photoCount} foto
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-mincho text-base font-bold leading-snug text-[#4a3732] transition-colors group-hover:text-[#b04350]">
          {album.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#9d867d]">
          {album.description}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-[#a88895]">
          <span className="inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[13px] text-[#c84a5b]">
              calendar_month
            </span>
            {album.date}
          </span>
          <span className="h-1 w-1 rounded-full bg-[#d9bda9]" />
          <span className="inline-flex min-w-0 items-center gap-1">
            <span className="material-symbols-outlined text-[13px] text-[#c84a5b]">
              location_on
            </span>
            <span className="truncate">{album.location}</span>
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#ecdfd2] pt-3">
          <button
            type="button"
            onClick={() => onToggleStatus(album)}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold transition-colors ${
              album.status === "published"
                ? "border-[#f0d9b0] bg-[#fff8ec] text-[#a9752c] hover:bg-[#fdf2e3]"
                : "border-[#c9dfc6] bg-[#f1f8f0] text-[#4f7a58] hover:bg-[#e6f2e3]"
            }`}
          >
            <span className="material-symbols-outlined text-sm">
              {album.status === "published" ? "edit_note" : "publish"}
            </span>
            {album.status === "published" ? "Jadikan Draft" : "Publish"}
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleFeatured(album)}
              aria-pressed={album.featured}
              aria-label={
                album.featured
                  ? "Hapus dari album pilihan"
                  : "Jadikan album pilihan"
              }
              title={
                album.featured
                  ? "Hapus dari album pilihan"
                  : "Jadikan album pilihan"
              }
              className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
                album.featured
                  ? "border-[#f0d9b0] bg-[#fff8ec] text-[#c98a2e]"
                  : "border-[#e8d8c8] bg-white text-[#b19aa4] hover:text-[#c98a2e]"
              }`}
            >
              <span className="material-symbols-outlined text-base">star</span>
            </button>
            <IconAction
              label="Edit album"
              icon="edit"
              onClick={() => onEdit(album)}
            />
            <IconAction
              label="Hapus album"
              icon="delete"
              tone="danger"
              onClick={() => onDelete(album)}
            />
          </div>
        </div>
      </div>
    </article>
  );
}

function AlbumListRow({
  album,
  onEdit,
  onDelete,
  onToggleStatus,
  onToggleFeatured,
}: {
  album: AdminAlbum;
  onEdit: (album: AdminAlbum) => void;
  onDelete: (album: AdminAlbum) => void;
  onToggleStatus: (album: AdminAlbum) => void;
  onToggleFeatured: (album: AdminAlbum) => void;
}) {
  return (
    <article className="card-lift group flex flex-col overflow-hidden rounded-2xl border border-[#e8d8c8] bg-[#fdf6ec]/90 shadow-[0_18px_45px_-28px_rgba(90,55,40,0.55)] hover:border-[#c84a5b]/35 sm:flex-row">
      <div className="relative h-44 w-full shrink-0 overflow-hidden sm:h-auto sm:w-56">
        <SafeImage
          src={album.cover}
          alt={album.title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2c1a1d]/75 via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:to-[#2c1a1d]/25" />
        <span className="absolute left-3 top-3 rounded-full border border-white/50 bg-white/85 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#b04350] backdrop-blur-md">
          {album.category}
        </span>
        <span className="absolute bottom-3 left-3 font-mincho text-sm tracking-[0.2em] text-pink-100/90">
          {album.jp}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <AlbumStatusBadge status={album.status} />
          {album.featured ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#f0d9b0] bg-[#fff8ec] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#a9752c]">
              <span className="material-symbols-outlined text-[13px]">
                star
              </span>
              Featured
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1 rounded-full border border-[#e8d8c8] bg-white/70 px-2.5 py-1 text-[9px] font-semibold text-[#8b717c]">
            <span className="material-symbols-outlined text-[13px]">
              photo_library
            </span>
            {album.photoCount} foto
          </span>
        </div>

        <h3 className="mt-2 font-mincho text-lg font-bold leading-snug text-[#4a3732] transition-colors group-hover:text-[#b04350]">
          {album.title}
        </h3>
        <p className="mt-1 line-clamp-2 max-w-2xl text-xs leading-relaxed text-[#9d867d]">
          {album.description}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-[#a88895]">
          <span className="inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[13px] text-[#c84a5b]">
              calendar_month
            </span>
            {album.date}
          </span>
          <span className="h-1 w-1 rounded-full bg-[#d9bda9]" />
          <span className="inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[13px] text-[#c84a5b]">
              location_on
            </span>
            {album.location}
          </span>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[#ecdfd2] pt-3">
          <button
            type="button"
            onClick={() => onToggleStatus(album)}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold transition-colors ${
              album.status === "published"
                ? "border-[#f0d9b0] bg-[#fff8ec] text-[#a9752c] hover:bg-[#fdf2e3]"
                : "border-[#c9dfc6] bg-[#f1f8f0] text-[#4f7a58] hover:bg-[#e6f2e3]"
            }`}
          >
            <span className="material-symbols-outlined text-sm">
              {album.status === "published" ? "edit_note" : "publish"}
            </span>
            {album.status === "published" ? "Jadikan Draft" : "Publish"}
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleFeatured(album)}
              aria-pressed={album.featured}
              aria-label={
                album.featured
                  ? "Hapus dari album pilihan"
                  : "Jadikan album pilihan"
              }
              title={
                album.featured
                  ? "Hapus dari album pilihan"
                  : "Jadikan album pilihan"
              }
              className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
                album.featured
                  ? "border-[#f0d9b0] bg-[#fff8ec] text-[#c98a2e]"
                  : "border-[#e8d8c8] bg-white text-[#b19aa4] hover:text-[#c98a2e]"
              }`}
            >
              <span className="material-symbols-outlined text-base">star</span>
            </button>
            <IconAction
              label="Edit album"
              icon="edit"
              onClick={() => onEdit(album)}
            />
            <IconAction
              label="Hapus album"
              icon="delete"
              tone="danger"
              onClick={() => onDelete(album)}
            />
          </div>
        </div>
      </div>
    </article>
  );
}

type AlbumsModuleProps = {
  albums: AdminAlbum[];
  albumCategories: string[];
  total: number;
  query: string;
  onQueryChange: (value: string) => void;
  categoryFilter: "all" | AlbumCategory;
  onCategoryFilterChange: (value: "all" | AlbumCategory) => void;
  statusFilter: "all" | AlbumStatus;
  onStatusFilterChange: (value: "all" | AlbumStatus) => void;
  sort: AlbumSortKey;
  onSortChange: (value: AlbumSortKey) => void;
  view: "grid" | "list";
  onViewChange: (value: "grid" | "list") => void;
  onResetFilters: () => void;
  onCreate: () => void;
  onEdit: (album: AdminAlbum) => void;
  onDelete: (album: AdminAlbum) => void;
  onToggleStatus: (album: AdminAlbum) => void;
  onToggleFeatured: (album: AdminAlbum) => void;
};

function AlbumsModule({
  albums,
  albumCategories,
  total,
  query,
  onQueryChange,
  categoryFilter,
  onCategoryFilterChange,
  statusFilter,
  onStatusFilterChange,
  sort,
  onSortChange,
  view,
  onViewChange,
  onResetFilters,
  onCreate,
  onEdit,
  onDelete,
  onToggleStatus,
  onToggleFeatured,
}: AlbumsModuleProps) {
  const categoryOptions = [
    { value: "all", label: "Semua Kategori" },
    ...albumCategories.map((category) => ({
      value: category,
      label: category,
    })),
  ];
  const statusOptions = [
    { value: "all", label: "Semua Status" },
    ...ALBUM_STATUS_OPTIONS.map((option) => ({
      value: option.value,
      label: option.label,
    })),
  ];

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-rose-300/25 bg-rose-300/10 px-3 py-1 text-rose-100 shadow-sm backdrop-blur-md">
            <span className="material-symbols-outlined text-[13px]">
              collections_bookmark
            </span>
            <span className="text-[9px] font-bold uppercase tracking-[0.18em]">
              Arsip Kegiatan
            </span>
          </span>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-white">
            Kelola Album &amp;{" "}
            <span className="font-serif italic text-rose-200">Kegiatan.</span>
          </h2>
          <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-rose-100/55 sm:text-sm">
            Susun dokumentasi, atur status publikasi, dan tandai album pilihan
            angkatan dalam satu tempat.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreate}
          className={`${PRIMARY_BUTTON_CLASS} self-start`}
        >
          <span className="relative z-10 material-symbols-outlined text-base">
            create_new_folder
          </span>
          <span className="relative z-10">Buat Album</span>
        </button>
      </div>

      <div className="mt-5 rounded-3xl border border-white/10 bg-[#2c151f]/70 p-4 shadow-[0_25px_70px_-35px_rgba(0,0,0,0.8)] backdrop-blur-md sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-6">
          <label className="block sm:col-span-2 xl:col-span-2">
            <span className="mb-1 block text-[9px] font-bold uppercase tracking-[0.14em] text-rose-200/50">
              Cari Album
            </span>
            <span className="relative block">
              <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base text-rose-200/50">
                search
              </span>
              <input
                type="text"
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder="Judul, lokasi, atau kegiatan..."
                className={`${DARK_INPUT_CLASS} pl-9 pr-9`}
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => onQueryChange("")}
                  aria-label="Hapus pencarian"
                  className="absolute right-2.5 top-1/2 flex -translate-y-1/2 cursor-pointer items-center text-rose-200/50 transition-colors hover:text-pink-200"
                >
                  <span className="material-symbols-outlined text-sm">
                    close
                  </span>
                </button>
              ) : null}
            </span>
          </label>

          <FilterSelect
            label="Kategori"
            value={categoryFilter}
            onChange={(value) =>
              onCategoryFilterChange(value as "all" | AlbumCategory)
            }
            options={categoryOptions}
          />
          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={(value) =>
              onStatusFilterChange(value as "all" | AlbumStatus)
            }
            options={statusOptions}
          />
          <FilterSelect
            label="Urutkan"
            value={sort}
            onChange={(value) => onSortChange(value as AlbumSortKey)}
            options={ALBUM_SORT_OPTIONS}
          />

          <div>
            <span className="mb-1 block text-[9px] font-bold uppercase tracking-[0.14em] text-rose-200/50">
              Tampilan
            </span>
            <div className="flex h-[46px] items-center gap-1 rounded-xl border border-white/15 bg-white/[0.06] p-1">
              <button
                type="button"
                onClick={() => onViewChange("grid")}
                aria-pressed={view === "grid"}
                aria-label="Tampilan grid"
                className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors ${
                  view === "grid"
                    ? "bg-[#b04350] text-white shadow-sm"
                    : "text-rose-100/50 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="material-symbols-outlined text-lg">
                  grid_view
                </span>
              </button>
              <button
                type="button"
                onClick={() => onViewChange("list")}
                aria-pressed={view === "list"}
                aria-label="Tampilan daftar"
                className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors ${
                  view === "list"
                    ? "bg-[#b04350] text-white shadow-sm"
                    : "text-rose-100/50 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="material-symbols-outlined text-lg">
                  view_agenda
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
          <p className="text-[11px] text-rose-100/45">
            Menampilkan{" "}
            <strong className="font-semibold text-pink-200">
              {albums.length}
            </strong>{" "}
            dari {total} album
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-[10px] font-semibold text-rose-100/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <span className="material-symbols-outlined text-sm">
              restart_alt
            </span>
            Reset Filter
          </button>
        </div>
      </div>

      {albums.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon="photo_library"
            title="Album tidak ditemukan"
            description="Coba kata kunci lain atau kembalikan filter untuk melihat seluruh koleksi album kegiatan."
            onReset={onResetFilters}
          />
        </div>
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          {view === "grid" ? (
            <motion.div
              key="grid"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
            >
          {albums.map((album) => (
            <AlbumCard
              key={album.id}
              album={album}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggleStatus={onToggleStatus}
              onToggleFeatured={onToggleFeatured}
            />
          ))}
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="mt-4 flex flex-col gap-4"
            >
          {albums.map((album) => (
            <AlbumListRow
              key={album.id}
              album={album}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggleStatus={onToggleStatus}
              onToggleFeatured={onToggleFeatured}
            />
          ))}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}

export default function AdminDashboard({
  initialStudents,
  initialAlbums,
  activities,
  mediaStorage,
  adminProfile,
  albumCategories,
}: {
  initialStudents: AdminStudent[];
  initialAlbums: AdminAlbum[];
  activities: {
    id: string;
    kind: ActivityKind;
    title: string;
    detail: string;
    time: string;
  }[];
  mediaStorage: {
    usedMb: number;
    quotaMb: number;
    photoMb: number;
    documentMb: number;
  };
  adminProfile: { name: string; role: string; avatar: string };
  albumCategories: string[];
}) {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabKey>(() => {
    const tab = searchParams.get("tab");
    return tab && TABS.some((item) => item.key === tab)
      ? (tab as TabKey)
      : "dashboard";
  });
  const [students, setStudents] = useState<AdminStudent[]>(initialStudents);
  const [albums, setAlbums] = useState<AdminAlbum[]>(initialAlbums);
  const studentClassOptions = useMemo(
    () => Array.from(new Set(students.map((student) => student.classGroup))),
    [students],
  );
  const studentMajorOptions = useMemo(
    () => Array.from(new Set(students.map((student) => student.major))),
    [students],
  );
  const studentClassFilterOptions = useMemo(
    () => [
      { value: "all", label: "Semua Kelas" },
      ...studentClassOptions.map((value) => ({ value, label: value })),
    ],
    [studentClassOptions],
  );
  const studentMajorFilterOptions = useMemo(
    () => [
      { value: "all", label: "Semua Jurusan" },
      ...studentMajorOptions.map((value) => ({ value, label: value })),
    ],
    [studentMajorOptions],
  );
  const [toast, setToast] = useState<ToastState | null>(null);

  const [studentQuery, setStudentQuery] = useState("");
  const [studentClass, setStudentClass] = useState("all");
  const [studentMajor, setStudentMajor] = useState("all");
  const [studentVerification, setStudentVerification] = useState<
    "all" | VerificationStatus
  >("all");
  const [studentSort, setStudentSort] =
    useState<StudentSortKey>("name-asc");

  const [albumQuery, setAlbumQuery] = useState("");
  const [albumCategory, setAlbumCategory] = useState<"all" | AlbumCategory>(
    "all",
  );
  const [albumStatus, setAlbumStatus] = useState<"all" | AlbumStatus>("all");
  const [albumSort, setAlbumSort] = useState<AlbumSortKey>("newest");
  const [albumView, setAlbumView] = useState<"grid" | "list">("grid");

  const [studentModal, setStudentModal] = useState<StudentModalState | null>(
    null,
  );
  const [albumModal, setAlbumModal] = useState<AlbumModalState | null>(null);
  const [studentToDelete, setStudentToDelete] =
    useState<AdminStudent | null>(null);
  const [albumToDelete, setAlbumToDelete] = useState<AdminAlbum | null>(null);

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);


  const notify = (
    message: string,
    tone: ToastState["tone"] = "success",
  ) => {
    setToast({ id: Date.now(), message, tone });
  };

  const filteredStudents = useMemo(() => {
    const needle = studentQuery.trim().toLowerCase();

    return students
      .filter((student) => {
        const matchesQuery =
          !needle ||
          student.name.toLowerCase().includes(needle) ||
          student.nisn.toLowerCase().includes(needle);
        const matchesClass =
          studentClass === "all" || student.classGroup === studentClass;
        const matchesMajor =
          studentMajor === "all" || student.major === studentMajor;
        const matchesVerification =
          studentVerification === "all" ||
          student.verification === studentVerification;

        return (
          matchesQuery &&
          matchesClass &&
          matchesMajor &&
          matchesVerification
        );
      })
      .sort((a, b) => {
        switch (studentSort) {
          case "name-desc":
            return b.name.localeCompare(a.name);
          case "nisn":
            return a.nisn.localeCompare(b.nisn);
          case "class":
            return (
              a.classGroup.localeCompare(b.classGroup) ||
              a.name.localeCompare(b.name)
            );
          default:
            return a.name.localeCompare(b.name);
        }
      });
  }, [
    students,
    studentQuery,
    studentClass,
    studentMajor,
    studentVerification,
    studentSort,
  ]);

  const filteredAlbums = useMemo(() => {
    const needle = albumQuery.trim().toLowerCase();

    return albums
      .filter((album) => {
        const matchesQuery =
          !needle ||
          [album.title, album.category, album.location, album.description].some(
            (value) => value.toLowerCase().includes(needle),
          );
        const matchesCategory =
          albumCategory === "all" || album.category === albumCategory;
        const matchesStatus =
          albumStatus === "all" || album.status === albumStatus;

        return matchesQuery && matchesCategory && matchesStatus;
      })
      .sort((a, b) => {
        switch (albumSort) {
          case "oldest":
            return a.dateISO.localeCompare(b.dateISO);
          case "title":
            return a.title.localeCompare(b.title);
          case "photos":
            return b.photoCount - a.photoCount;
          default:
            return b.dateISO.localeCompare(a.dateISO);
        }
      });
  }, [albums, albumQuery, albumCategory, albumStatus, albumSort]);

  const pendingCount = students.filter(
    (student) => student.verification === "pending",
  ).length;
  const draftCount = albums.filter((album) => album.status === "draft").length;

  const resetStudentFilters = () => {
    setStudentQuery("");
    setStudentClass("all");
    setStudentMajor("all");
    setStudentVerification("all");
    setStudentSort("name-asc");
  };

  const resetAlbumFilters = () => {
    setAlbumQuery("");
    setAlbumCategory("all");
    setAlbumStatus("all");
    setAlbumSort("newest");
  };

  const openCreateStudent = () => {
    setActiveTab("students");
    setStudentModal({ mode: "create" });
  };

  const openCreateAlbum = () => {
    setActiveTab("albums");
    setAlbumModal({ mode: "create" });
  };

  const openReviewQueue = () => {
    setActiveTab("students");
    setStudentQuery("");
    setStudentClass("all");
    setStudentMajor("all");
    setStudentVerification("pending");
  };

  const createStudent = async (values: StudentFormValues) => {
    const result = await createStudentAction(values);
    if (!result.ok) {
      notify(result.error ?? "Gagal menambah mahasiswa.", "error");
      return;
    }
    setStudents((current) => [
      { id: result.data?.id ?? `temp-${Date.now()}`, ...values },
      ...current,
    ]);
    notify(`Mahasiswa ${values.name} berhasil ditambahkan`);
    setStudentModal(null);
  };

  const updateStudent = async (id: string, values: StudentFormValues) => {
    const result = await updateStudentAction(id, values);
    if (!result.ok) {
      notify(result.error ?? "Gagal memperbarui mahasiswa.", "error");
      return;
    }
    setStudents((current) =>
      current.map((student) =>
        student.id === id ? { ...student, ...values } : student,
      ),
    );
    notify(`Profil ${values.name} berhasil diperbarui`);
    setStudentModal(null);
  };

  const toggleVerification = async (student: AdminStudent) => {
    const next: VerificationStatus =
      student.verification === "verified" ? "pending" : "verified";
    const result = await setStudentVerificationAction(
      student.id,
      next === "verified",
    );
    if (!result.ok) {
      notify(result.error ?? "Gagal mengubah verifikasi.", "error");
      return;
    }
    setStudents((current) =>
      current.map((item) =>
        item.id === student.id ? { ...item, verification: next } : item,
      ),
    );
    notify(
      next === "verified"
        ? `${student.name} berhasil diverifikasi`
        : `Verifikasi ${student.name} dibatalkan`,
    );
  };

  const confirmDeleteStudent = async () => {
    const target = studentToDelete;
    if (!target) return;
    const result = await deleteStudentAction(target.id);
    if (!result.ok) {
      notify(result.error ?? "Gagal menghapus mahasiswa.", "error");
      return;
    }
    setStudents((current) =>
      current.filter((student) => student.id !== target.id),
    );
    notify(`Data ${target.name} berhasil dihapus`);
    setStudentToDelete(null);
  };

  const createAlbum = async (values: AlbumFormValues) => {
    const result = await createAlbumAction(values);
    if (!result.ok) {
      notify(result.error ?? "Gagal membuat album.", "error");
      return;
    }
    const album: AdminAlbum = {
      id: `${slugify(values.title)}-${Date.now()}`,
      title: values.title,
      jp: jpForCategory(values.category),
      category: values.category,
      date: formatAlbumDate(values.dateISO),
      dateISO: values.dateISO,
      location: values.location,
      description: values.description,
      cover: values.cover || "/images/japanese-school.png",
      photoCount: values.photos.length,
      photos: values.photos.map((photo) => ({
        src: photo.url,
        caption: photo.caption,
      })),
      contributorIds: values.contributorIds,
      featured: values.featured,
      status: values.status,
    };

    setAlbums((current) => [album, ...current]);
    notify(`Album ${values.title} berhasil dibuat`);
    setAlbumModal(null);
  };

  const updateAlbum = async (id: string, values: AlbumFormValues) => {
    const result = await updateAlbumAction(id, values);
    if (!result.ok) {
      notify(result.error ?? "Gagal memperbarui album.", "error");
      return;
    }
    setAlbums((current) =>
      current.map((album) =>
        album.id === id
          ? {
              ...album,
              title: values.title,
              jp: jpForCategory(values.category),
              category: values.category,
              date: formatAlbumDate(values.dateISO),
              dateISO: values.dateISO,
              location: values.location,
              description: values.description,
              cover: values.cover || album.cover,
              photoCount: values.photos.length,
              photos: values.photos.map((photo) => ({
                src: photo.url,
                caption: photo.caption,
              })),
              contributorIds: values.contributorIds,
              featured: values.featured,
              status: values.status,
            }
          : album,
      ),
    );
    notify(`Album ${values.title} berhasil diperbarui`);
    setAlbumModal(null);
  };

  const toggleAlbumStatus = async (album: AdminAlbum) => {
    const next: AlbumStatus =
      album.status === "published" ? "draft" : "published";
    const result = await setAlbumStatusAction(album.id, next === "published");
    if (!result.ok) {
      notify(result.error ?? "Gagal mengubah status album.", "error");
      return;
    }
    setAlbums((current) =>
      current.map((item) =>
        item.id === album.id ? { ...item, status: next } : item,
      ),
    );
    notify(
      next === "published"
        ? `Album ${album.title} dipublikasikan`
        : `Album ${album.title} disimpan sebagai draft`,
    );
  };

  const toggleAlbumFeatured = async (album: AdminAlbum) => {
    const next = !album.featured;
    const result = await setAlbumFeaturedAction(album.id, next);
    if (!result.ok) {
      notify(result.error ?? "Gagal mengubah album unggulan.", "error");
      return;
    }
    setAlbums((current) =>
      current.map((item) =>
        item.id === album.id ? { ...item, featured: next } : item,
      ),
    );
    notify(
      next
        ? `${album.title} dijadikan album pilihan`
        : `${album.title} dihapus dari album pilihan`,
    );
  };

  const confirmDeleteAlbum = async () => {
    const target = albumToDelete;
    if (!target) return;
    const result = await deleteAlbumAction(target.id);
    if (!result.ok) {
      notify(result.error ?? "Gagal menghapus album.", "error");
      return;
    }
    setAlbums((current) => current.filter((album) => album.id !== target.id));
    notify(`Album ${target.title} berhasil dihapus`);
    setAlbumToDelete(null);
  };

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-24 top-6 h-72 w-72 rounded-full bg-rose-400/15 blur-[110px]" />
        <div className="pointer-events-none absolute -right-24 top-20 h-80 w-80 rounded-full bg-pink-400/10 blur-[120px]" />

        <div className="relative mx-auto w-full max-w-[1360px] px-5 pb-6 pt-10 sm:px-8 lg:px-12">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-rose-200/45"
          >
            <Link
              href="/beranda"
              className="transition-colors hover:text-pink-200"
            >
              Beranda
            </Link>
            <span className="material-symbols-outlined text-xs">
              chevron_right
            </span>
            <span className="text-pink-200">Admin Console</span>
          </nav>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="min-w-0 max-w-2xl">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-rose-300/25 bg-rose-300/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-rose-100 shadow-sm backdrop-blur-md">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#e782a5]" />
                  Admin • Panitia Buku Tahunan
                </span>
                <span className="font-jp text-xs tracking-widest text-rose-200/50">
                  管理コンソール
                </span>
              </div>

              <h1 className="text-balance text-3xl font-bold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-5xl">
                Admin{" "}
                <span className="font-serif italic text-rose-200">
                  Console.
                </span>
              </h1>

              <div className="mt-4 flex items-center gap-3">
                <div className="animate-line h-px w-10 bg-rose-300/70" />
                <p className="text-xs font-medium tracking-[0.22em] text-rose-200/60 sm:text-sm">
                  Ruang Panitia — 運営の部屋
                </p>
              </div>

              <p className="mt-3 max-w-xl text-sm leading-7 text-white/55 sm:text-base">
                Kelola data mahasiswa, album kegiatan, dan konten buku tahunan
                dalam satu ruang kerja yang rapi. Semua perubahan pada sesi ini
                tersimpan sebagai state lokal.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/25 bg-emerald-300/10 px-3.5 py-2 text-[10px] font-semibold text-emerald-200 shadow-sm backdrop-blur-md">
                <span className="material-symbols-outlined text-sm">
                  verified_user
                </span>
                Sesi Admin Aktif
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-2 text-[10px] font-semibold text-rose-100 shadow-sm backdrop-blur-md">
                <span className="material-symbols-outlined text-sm text-[#c84a5b]">
                  badge
                </span>
                2023 — 2027
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1360px] px-5 pb-16 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <div className="lg:sticky lg:top-28">
              <div className="rounded-3xl border border-white/10 bg-[#2c151f]/70 p-2 shadow-[0_25px_70px_-35px_rgba(0,0,0,0.8)] backdrop-blur-md">
                <nav
                  aria-label="Modul admin"
                  className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col"
                >
                  {TABS.map((tab) => {
                    const isActive = activeTab === tab.key;
                    const badge =
                      tab.key === "students"
                        ? pendingCount
                        : tab.key === "albums"
                          ? draftCount
                          : 0;

                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setActiveTab(tab.key)}
                        aria-pressed={isActive}
                        className={`relative flex min-w-fit flex-1 cursor-pointer items-center gap-2.5 rounded-2xl px-2.5 py-2.5 text-left transition-colors lg:w-full lg:flex-none ${
                          isActive
                            ? "text-white"
                            : "text-rose-100/60 hover:bg-white/[0.06] hover:text-white"
                        }`}
                      >
                        {isActive ? (
                          <motion.span
                            layoutId="admin-tab-pill"
                            className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#b04350] to-[#d2727c] shadow-[0_8px_20px_-10px_rgba(176,67,80,0.7)]"
                            transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          />
                        ) : null}
                        <span
                          className={`material-symbols-outlined relative z-10 text-lg ${
                            isActive ? "text-white" : "text-rose-300"
                          }`}
                        >
                          {tab.icon}
                        </span>
                        <span className="relative z-10 min-w-0 flex-1">
                          <span className="block text-xs font-bold">
                            {tab.label}
                          </span>
                          <span
                            className={`hidden text-[9px] lg:block ${
                              isActive ? "text-white/70" : "text-rose-100/40"
                            }`}
                          >
                            {tab.description}
                          </span>
                        </span>
                        {badge > 0 ? (
                          <span
                            className={`relative z-10 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                              isActive
                                ? "bg-white/20 text-white"
                                : "bg-rose-300/15 text-rose-100"
                            }`}
                          >
                            {badge}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="mt-4 hidden rounded-3xl border border-white/10 bg-[#2c151f]/70 p-5 shadow-[0_25px_70px_-35px_rgba(0,0,0,0.8)] backdrop-blur-md lg:block">
                <div className="flex items-center gap-3">
                  <SafeImage
                    src={adminProfile.avatar}
                    alt={adminProfile.name}
                    className="h-12 w-12 shrink-0 rounded-2xl border-2 border-white object-cover shadow-md"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">
                      {adminProfile.name}
                    </p>
                    <p className="truncate text-[10px] uppercase tracking-[0.12em] text-rose-200/50">
                      {adminProfile.role}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-4">
                  <div className="rounded-xl bg-white/[0.06] px-3 py-2 text-center">
                    <p className="text-lg font-bold leading-none text-pink-200">
                      {students.length}
                    </p>
                    <p className="mt-1 text-[9px] uppercase tracking-[0.12em] text-rose-100/40">
                      Mahasiswa
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/[0.06] px-3 py-2 text-center">
                    <p className="text-lg font-bold leading-none text-pink-200">
                      {albums.length}
                    </p>
                    <p className="mt-1 text-[9px] uppercase tracking-[0.12em] text-rose-100/40">
                      Album
                    </p>
                  </div>
                </div>

                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#c9dfc6] bg-[#f1f8f0] px-3 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#4f7a58]">
                  <span className="material-symbols-outlined text-[13px]">
                    verified
                  </span>
                  Akses penuh
                </span>
              </div>

              <div className="relative mt-4 hidden overflow-hidden rounded-3xl border border-[#e8c4c0]/70 bg-gradient-to-br from-[#fff5f7] to-[#f9e5e2] p-5 lg:block">
                <span className="pointer-events-none absolute -bottom-4 -right-1 select-none font-mincho text-6xl text-[#c84a5b]/10">
                  桜
                </span>
                <span className="font-mincho text-xl text-[#d9a0a8]">✿</span>
                <p className="mt-2 font-serif text-sm italic leading-relaxed text-[#7b4d60]">
                  “Arsip yang rapi adalah hadiah terbaik untuk kenangan yang
                  ingin kita jaga.”
                </p>
                <p className="mt-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#b08a98]">
                  Nexorika Notes
                </p>
              </div>
            </div>
          </aside>

          <div key={activeTab} className="animate-rise min-w-0 lg:col-span-9">
            {activeTab === "dashboard" ? (
              <DashboardModule
                students={students}
                albums={albums}
                activities={activities}
                mediaStorage={mediaStorage}
                onAddStudent={openCreateStudent}
                onCreateAlbum={openCreateAlbum}
                onReview={openReviewQueue}
              />
            ) : null}

            {activeTab === "students" ? (
              <StudentsModule
                students={filteredStudents}
                total={students.length}
                classOptions={studentClassFilterOptions}
                majorOptions={studentMajorFilterOptions}
                query={studentQuery}
                onQueryChange={setStudentQuery}
                classFilter={studentClass}
                onClassFilterChange={setStudentClass}
                majorFilter={studentMajor}
                onMajorFilterChange={setStudentMajor}
                verificationFilter={studentVerification}
                onVerificationFilterChange={setStudentVerification}
                sort={studentSort}
                onSortChange={setStudentSort}
                onResetFilters={resetStudentFilters}
                onCreate={openCreateStudent}
                onView={(student) =>
                  setStudentModal({ mode: "view", student })
                }
                onEdit={(student) =>
                  setStudentModal({ mode: "edit", student })
                }
                onToggleVerification={toggleVerification}
                onDelete={setStudentToDelete}
              />
            ) : null}

            {activeTab === "albums" ? (
              <AlbumsModule
                albums={filteredAlbums}
                albumCategories={albumCategories}
                total={albums.length}
                query={albumQuery}
                onQueryChange={setAlbumQuery}
                categoryFilter={albumCategory}
                onCategoryFilterChange={setAlbumCategory}
                statusFilter={albumStatus}
                onStatusFilterChange={setAlbumStatus}
                sort={albumSort}
                onSortChange={setAlbumSort}
                view={albumView}
                onViewChange={setAlbumView}
                onResetFilters={resetAlbumFilters}
                onCreate={openCreateAlbum}
                onEdit={(album) => setAlbumModal({ mode: "edit", album })}
                onDelete={setAlbumToDelete}
                onToggleStatus={toggleAlbumStatus}
                onToggleFeatured={toggleAlbumFeatured}
              />
            ) : null}
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {studentModal?.mode === "create" ? (
          <StudentFormModal
            key="create-student"
            initial={null}
          availableClassOptions={studentClassOptions}
          availableMajorOptions={studentMajorOptions}
          onClose={() => setStudentModal(null)}
          onSubmit={createStudent}
        />
      ) : null}

      {studentModal?.mode === "edit" ? (
        <StudentFormModal
          key={`edit-student-${studentModal.student.id}`}
          initial={studentModal.student}
          availableClassOptions={studentClassOptions}
          availableMajorOptions={studentMajorOptions}
          onClose={() => setStudentModal(null)}
          onSubmit={(values) =>
            updateStudent(studentModal.student.id, values)
          }
        />
      ) : null}

      {studentModal?.mode === "view" ? (
        <StudentViewModal
          key={`view-student-${studentModal.student.id}`}
          student={studentModal.student}
          onClose={() => setStudentModal(null)}
          onEdit={(student) => setStudentModal({ mode: "edit", student })}
        />
      ) : null}

      {albumModal?.mode === "create" ? (
        <AlbumFormModal
          key="create-album"
          initial={null}
          students={students}
          albumCategories={albumCategories}
          onClose={() => setAlbumModal(null)}
          onSubmit={createAlbum}
        />
      ) : null}

      {albumModal?.mode === "edit" ? (
        <AlbumFormModal
          key={`edit-album-${albumModal.album.id}`}
          initial={albumModal.album}
          students={students}
          albumCategories={albumCategories}
          onClose={() => setAlbumModal(null)}
          onSubmit={(values) => updateAlbum(albumModal.album.id, values)}
        />
      ) : null}

      {studentToDelete ? (
        <ConfirmDeleteModal
          key="delete-student"
          title="Hapus Data Mahasiswa?"
          description={`Profil "${studentToDelete.name}" akan dihapus dari daftar mahasiswa. Data asli pada katalog publik tidak berubah.`}
          confirmLabel="Hapus Mahasiswa"
          onClose={() => setStudentToDelete(null)}
          onConfirm={confirmDeleteStudent}
        />
      ) : null}

      {albumToDelete ? (
        <ConfirmDeleteModal
          key="delete-album"
          title="Hapus Album?"
          description={`Album "${albumToDelete.title}" akan dihapus dari daftar album admin. Koleksi publik pada halaman album tidak berubah.`}
          confirmLabel="Hapus Album"
          onClose={() => setAlbumToDelete(null)}
          onConfirm={confirmDeleteAlbum}
        />
        ) : null}
      </AnimatePresence>

      {toast ? (
        <div
          key={toast.id}
          className="animate-rise pointer-events-none fixed bottom-5 right-5 z-[110] flex max-w-sm items-center gap-3 rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-[0_20px_50px_-20px_rgba(74,45,64,0.45)] backdrop-blur-xl"
        >
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white ${
              toast.tone === "success"
                ? "bg-gradient-to-br from-[#b04350] to-[#d2727c]"
                : "bg-[#ba1a1a]"
            }`}
          >
            <span className="material-symbols-outlined text-lg">
              {toast.tone === "success" ? "check" : "error"}
            </span>
          </span>
          <p className="text-xs font-medium text-[#4a2f3b]">{toast.message}</p>
        </div>
      ) : null}
    </>
  );
}




