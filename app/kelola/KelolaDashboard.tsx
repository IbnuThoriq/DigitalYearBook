"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  addManagedFileAction,
  removeManagedFileAction,
  savePrivacyAction,
  saveProfileAction,
} from "@/lib/actions";
import { createClient as createBrowserClient } from "@/lib/supabase/client";
import type {
  EditableProfile,
  ManagedFileItem,
  PrivacySettingsData,
} from "@/lib/yearbook";

type FileCategory = "Foto" | "Dokumen";
type FileKind = "image" | "document";
type ManagedFile = ManagedFileItem;

const FILE_CATEGORIES: FileCategory[] = ["Foto", "Dokumen"];

type TabKey = "profil" | "berkas" | "privasi";

type PrivacyKey =
  | "publicProfile"
  | "signatures"
  | "downloads"
  | "notifications";

type ToastState = {
  id: number;
  message: string;
};

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: "profil", label: "Profil", icon: "person" },
  { key: "berkas", label: "Berkas", icon: "folder_open" },
  { key: "privasi", label: "Privasi", icon: "shield" },
];

const PRIVACY_ITEMS: {
  key: PrivacyKey;
  label: string;
  description: string;
  icon: string;
}[] = [
  {
    key: "publicProfile",
    label: "Profil Publik",
    description:
      "Izinkan rekan seangkatan melihat profil, kutipan, dan foto terbarumu.",
    icon: "public",
  },
  {
    key: "signatures",
    label: "Tanda Tangan Digital",
    description:
      "Terima tanda tangan dan pesan perpisahan dari kawan di halaman profilmu.",
    icon: "draw",
  },
  {
    key: "downloads",
    label: "Unduhan Foto Resolusi Tinggi",
    description:
      "Izinkan orang lain mengunduh foto profil dan sampul versi kualitas penuh.",
    icon: "download",
  },
  {
    key: "notifications",
    label: "Notifikasi Email",
    description:
      "Kirim email saat ada tanda tangan baru atau album angkatan diperbarui.",
    icon: "notifications",
  },
];

const INPUT_CLASS =
  "w-full rounded-xl border border-[#e8d8c8] bg-white/80 px-4 py-3 text-sm text-[#4a3732] outline-none transition-all placeholder:text-[#c0a9a0] focus:border-[#c84a5b]/50 focus:bg-white focus:ring-4 focus:ring-[#c84a5b]/10";

const LABEL_CLASS =
  "mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#654c57]";

const CHIP_BUTTON_CLASS =
  "inline-flex items-center gap-1 rounded-md border border-[#e8d8c8] bg-white px-2 py-1 text-[10px] font-semibold text-[#8b717c] transition-colors hover:border-[#c84a5b] hover:text-[#b04350]";

function formatBytes(bytes: number) {
  if (bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

function FileCard({
  file,
  onPreview,
  onApplyAvatarFromFile,
  onRemove,
}: {
  file: ManagedFile;
  onPreview: (file: ManagedFile) => void;
  onApplyAvatarFromFile: (file: ManagedFile) => void;
  onRemove: (file: ManagedFile) => void;
}) {
  return (
    <article className="group flex items-start gap-3 rounded-2xl border border-[#e8d8c8] bg-white/70 p-3.5 transition-colors hover:border-[#c84a5b]/40 hover:bg-white">
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#e8d8c8] bg-[#f9e5e2]">
        {file.kind === "image" && file.src ? (
          <Image
            src={file.src}
            alt={file.name}
            fill
            sizes="64px"
            className="object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-[#b04350]">
            <span className="material-symbols-outlined text-2xl">
              {file.name.endsWith(".csv") ? "table_chart" : "description"}
            </span>
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className="truncate text-sm font-semibold text-[#4a3732]"
          title={file.name}
        >
          {file.name}
        </p>
        <p className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-[#a88895]">
          {file.category} • {formatBytes(file.sizeBytes)} • {file.date}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {file.kind === "image" ? (
            <button
              type="button"
              onClick={() => onPreview(file)}
              className={CHIP_BUTTON_CLASS}
            >
              <span className="material-symbols-outlined text-[13px]">
                visibility
              </span>
              Pratinjau
            </button>
          ) : null}
          {file.kind === "image" ? (
            <button
              type="button"
              onClick={() => onApplyAvatarFromFile(file)}
              className={CHIP_BUTTON_CLASS}
            >
              <span className="material-symbols-outlined text-[13px]">
                account_circle
              </span>
              Avatar
            </button>
          ) : null}
          {file.src ? (
            <a
              href={file.src}
              download={file.name}
              className={CHIP_BUTTON_CLASS}
            >
              <span className="material-symbols-outlined text-[13px]">
                download
              </span>
              Unduh
            </a>
          ) : null}
          <button
            type="button"
            onClick={() => onRemove(file)}
            aria-label={`Hapus ${file.name}`}
            title="Hapus berkas"
            className="ml-auto flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[#b5766a] transition-colors hover:bg-[#fff3f1] hover:text-[#ba1a1a]"
          >
            <span className="material-symbols-outlined text-base">delete</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export default function KelolaDashboard({
  initialProfile,
  initialFiles,
  initialPrivacy,
  albumCount,
  signatureCount,
  storageQuotaBytes,
}: {
  initialProfile: EditableProfile;
  initialFiles: ManagedFile[];
  initialPrivacy: PrivacySettingsData;
  albumCount: number;
  signatureCount: number;
  storageQuotaBytes: number;
}) {
  const [activeTab, setActiveTab] = useState<TabKey>("profil");
  const [profile, setProfile] = useState<EditableProfile>(initialProfile);
  const [files, setFiles] = useState<ManagedFile[]>(initialFiles);
  const [fileFilter, setFileFilter] = useState<"all" | FileCategory>("all");
  const [fileQuery, setFileQuery] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [previewFile, setPreviewFile] = useState<ManagedFile | null>(null);
  const [privacy, setPrivacy] =
    useState<Record<PrivacyKey, boolean>>(initialPrivacy);
  const [toast, setToast] = useState<ToastState | null>(null);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const panRef = useRef<{
    key: "avatarPosY" | "coverPosY";
    startY: number;
    startPos: number;
    height: number;
  } | null>(null);

  const checklist = [
    {
      label: "Foto profil",
      done: Boolean(profile.avatar),
    },
    {
      label: "Nama & kelas",
      done: Boolean(profile.name && profile.classGroup),
    },
    {
      label: "Kutipan kelulusan",
      done: Boolean(profile.quote.trim()),
    },
    {
      label: "Kontak & sosial",
      done: Boolean(profile.instagram.trim() && profile.email.trim()),
    },
    {
      label: "Tautan portofolio",
      done: Boolean(profile.portfolio.trim()),
    },
  ];

  const completedItems = checklist.filter((item) => item.done).length;
  const completion = Math.round((completedItems / checklist.length) * 100);

  const usedBytes = files.reduce((total, file) => total + file.sizeBytes, 0);
  const usedPercent = Math.min(
    100,
    (usedBytes / storageQuotaBytes) * 100,
  );
  const remainingBytes = Math.max(0, storageQuotaBytes - usedBytes);

  const visibleFiles = files.filter((file) => {
    const needle = fileQuery.trim().toLowerCase();
    const matchesCategory =
      fileFilter === "all" || file.category === fileFilter;
    const matchesQuery = !needle || file.name.toLowerCase().includes(needle);

    return matchesCategory && matchesQuery;
  });

  const notify = (message: string) =>
    setToast({ id: Date.now(), message });

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!previewFile) return;

    const previousOverflow = document.body.style.overflow;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreviewFile(null);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [previewFile]);

  const updateProfile = (key: keyof EditableProfile, value: string) => {
    setProfile((current) => ({ ...current, [key]: value }));
  };

  const startAvatarPan = (event: PointerEvent<HTMLElement>) => {
    panRef.current = {
      key: "avatarPosY",
      startY: event.clientY,
      startPos: profile.avatarPosY,
      height: event.currentTarget.getBoundingClientRect().height || 1,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const startCoverPan = (event: PointerEvent<HTMLElement>) => {
    panRef.current = {
      key: "coverPosY",
      startY: event.clientY,
      startPos: profile.coverPosY,
      height: event.currentTarget.getBoundingClientRect().height || 1,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const movePhotoPan = (event: PointerEvent<HTMLElement>) => {
    const pan = panRef.current;
    if (!pan) return;
    const delta = (event.clientY - pan.startY) / pan.height;
    const next = Math.min(
      100,
      Math.max(0, Math.round(pan.startPos - delta * 60)),
    );
    setProfile((current) =>
      current[pan.key] === next ? current : { ...current, [pan.key]: next },
    );
  };

  const endPhotoPan = () => {
    panRef.current = null;
  };

  const handleProfileImage = async (
    event: ChangeEvent<HTMLInputElement>,
    target: "avatar" | "cover",
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("Pilih berkas gambar JPG atau PNG");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify("Ukuran gambar maksimal 5 MB");
      return;
    }

    try {
      const supabase = createBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        notify("Sesi berakhir, silakan masuk lagi");
        return;
      }

      const path = `${user.id}/${target}-${Date.now()}-${file.name}`;
      const { error } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true });
      if (error) throw error;

      const publicUrl =
        supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
      setProfile((current) => ({ ...current, [target]: publicUrl }));
      notify(
        target === "avatar"
          ? "Foto profil berhasil diunggah"
          : "Foto sampul berhasil diunggah",
      );
    } catch (error) {
      notify(
        error instanceof Error
          ? `Gagal mengunggah gambar: ${error.message}`
          : "Gagal mengunggah gambar, silakan coba lagi",
      );
    }
  };

  const handleFiles = async (list: FileList | null) => {
    if (!list || list.length === 0) return;

    const selected = Array.from(list);
    const valid = selected.filter(
      (file) => file.size <= 20 * 1024 * 1024,
    );
    const rejected = selected.length - valid.length;

    if (valid.length === 0) {
      notify(`${rejected} berkas melebihi batas 20 MB`);
      return;
    }

    try {
      const supabase = createBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        notify("Sesi berakhir, silakan masuk lagi");
        return;
      }

      const mapped: ManagedFile[] = [];
      for (const [index, file] of valid.entries()) {
        const isImage = file.type.startsWith("image/");
        const category: FileCategory = isImage ? "Foto" : "Dokumen";
        const kind: FileKind = isImage ? "image" : "document";
        const storageKey = `${user.id}/${Date.now()}-${index}-${file.name}`;

        const { error } = await supabase.storage
          .from("kelola-files")
          .upload(storageKey, file);
        if (error) continue;

        const { data: signed } = await supabase.storage
          .from("kelola-files")
          .createSignedUrl(storageKey, 60 * 60 * 24 * 7);
        const result = await addManagedFileAction({
          name: file.name,
          category,
          kind,
          sizeBytes: file.size,
          url: signed?.signedUrl ?? "",
          storageKey,
        });
        if (!result.ok) continue;

        mapped.push({
          id: `upload-${Date.now()}-${index}`,
          name: file.name,
          category,
          kind,
          sizeBytes: file.size,
          date: "Baru saja",
          src: signed?.signedUrl ?? "",
        });
      }

      if (mapped.length === 0) {
        notify("Tidak ada berkas yang berhasil diunggah");
        return;
      }
      setFiles((current) => [...mapped, ...current]);
      setFileFilter("all");
      setFileQuery("");
      notify(
        rejected > 0
          ? `${mapped.length} berkas diunggah, ${rejected} dilewati karena melebihi 20 MB`
          : `${mapped.length} berkas berhasil diunggah`,
      );
    } catch {
      notify("Sebagian berkas gagal diunggah, silakan coba lagi");
    }
  };

  const removeFile = async (file: ManagedFile) => {
    const result = await removeManagedFileAction(file.id);
    if (!result.ok) {
      notify(result.error ?? "Gagal menghapus berkas");
      return;
    }
    setFiles((current) => current.filter((item) => item.id !== file.id));
    if (previewFile?.id === file.id) setPreviewFile(null);
    notify(`"${file.name}" dihapus dari arsip`);
  };

  const applyAvatarFromFile = (file: ManagedFile) => {
    const src = file.src;
    if (!src) return;
    setProfile((current) => ({ ...current, avatar: src }));
    notify("Foto profil berhasil diperbarui");
  };

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = await saveProfileAction(profile);
    if (!result.ok) {
      notify(result.error ?? "Gagal menyimpan profil");
      return;
    }
    notify("Perubahan profil berhasil disimpan");
  };

  const resetProfile = () => {
    setProfile(initialProfile);
    notify("Perubahan dikembalikan ke data awal");
  };

  const savePrivacy = async () => {
    const result = await savePrivacyAction(privacy);
    if (!result.ok) {
      notify(result.error ?? "Gagal menyimpan privasi");
      return;
    }
    notify("Pengaturan privasi berhasil disimpan");
  };

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-24 top-6 h-72 w-72 rounded-full bg-[#f4d9c4]/50 blur-[110px]" />
        <div className="pointer-events-none absolute -right-24 top-20 h-80 w-80 rounded-full bg-[#eec9d4]/45 blur-[120px]" />

        <div className="relative mx-auto w-full max-w-[1360px] px-5 pb-8 pt-10 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="min-w-0 max-w-2xl">
              <nav className="mb-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a88895]">
                <Link
                  href="/beranda"
                  className="transition-colors hover:text-[#b04350]"
                >
                  Beranda
                </Link>
                <span className="material-symbols-outlined text-xs">
                  chevron_right
                </span>
                <span className="text-[#b04350]">Kelola Profil &amp; File</span>
              </nav>

              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#e8c4c0] bg-white/75 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#b04350] shadow-sm backdrop-blur-md">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#c84a5b]" />
                  Ruang Pribadi Anggota
                </span>
                <span className="font-jp text-xs tracking-widest text-[#b5766a]">
                  プロフィール管理
                </span>
              </div>

              <h1 className="text-balance text-3xl font-bold leading-[1.08] tracking-tight text-[#4a3732] sm:text-4xl lg:text-5xl">
                Kelola Profil &amp;{" "}
                <span className="font-serif italic text-[#c25b80]">File.</span>
              </h1>

              <div className="mt-4 flex items-center gap-3">
                <div className="animate-line h-px w-10 bg-[#c84a5b]/70" />
                <p className="text-xs font-medium tracking-[0.22em] text-[#b06a6e] sm:text-sm">
                  自分らしさ — TAMPILKAN DIRIMU
                </p>
              </div>

              <p className="mt-3 max-w-xl text-sm leading-7 text-[#7b646e] sm:text-base">
                Perbarui identitas, unggah dokumentasi, dan atur siapa yang
                boleh melihat kenanganmu. Semua dalam satu ruang yang rapi dan
                aman.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e8d8c8] bg-white/80 px-3.5 py-2 text-[10px] font-semibold text-[#4f7a58] shadow-sm backdrop-blur-md">
                <span className="material-symbols-outlined text-sm">
                  verified
                </span>
                Akun Terverifikasi
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e8d8c8] bg-white/80 px-3.5 py-2 text-[10px] font-semibold text-[#7b4d60] shadow-sm backdrop-blur-md">
                <span className="material-symbols-outlined text-sm text-[#c84a5b]">
                  badge
                </span>
                {profile.classGroup} • 2023–2027
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-[1360px] grid-cols-1 gap-6 px-5 pb-16 sm:px-8 lg:grid-cols-12 lg:px-12">
        <aside className="order-2 flex flex-col gap-5 lg:order-1 lg:col-span-4">
          <div className="overflow-hidden rounded-3xl border border-[#e8d8c8] bg-[#fdf6ec]/90 shadow-[0_18px_50px_-30px_rgba(90,55,40,0.5)] backdrop-blur-md">
            <div className="relative h-28">
              <Image
                src={profile.cover}
                alt="Foto sampul profil"
                fill
                sizes="(min-width: 1024px) 33vw, 100vw"
                className="object-cover"
                style={{ objectPosition: `50% ${profile.coverPosY}%` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#3d2b35]/65 via-transparent to-transparent" />
              <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/40 bg-white/85 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#b04350] backdrop-blur-md">
                <span className="material-symbols-outlined text-[12px]">
                  visibility
                </span>
                Publik
              </span>
            </div>

            <div className="relative px-5 pb-5">
              <div className="-mt-10 flex items-end justify-between gap-3">
                <div className="relative h-20 w-20 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-lg">
                  <Image
                    src={profile.avatar}
                    alt={profile.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                    style={{ objectPosition: `50% ${profile.avatarPosY}%` }}
                  />
                </div>
                <Link
                  href={`/profil/${profile.nisn}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#ecdfd2] bg-white/85 px-3 py-1.5 text-[10px] font-semibold text-[#b04350] transition-colors hover:bg-[#f9e5e2]"
                >
                  Lihat Profil
                  <span className="material-symbols-outlined text-sm">
                    open_in_new
                  </span>
                </Link>
              </div>

              <h2 className="mt-3 text-lg font-bold leading-snug text-[#4a3732]">
                {profile.name}
              </h2>
              <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-[#a88895]">
                {profile.role}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#e8c4c0] bg-[#f9e5e2] px-2.5 py-1 text-[10px] font-semibold text-[#b04350]">
                  {profile.classGroup}
                </span>
                <span className="rounded-full border border-[#e8d8c8] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#8b717c]">
                  NPM {profile.nisn}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#ecdfd2] pt-4 text-center">
                {[
                  { value: String(files.length), label: "Berkas" },
                  { value: String(albumCount), label: "Album" },
                  { value: String(signatureCount), label: "Tanda Tangan" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="text-lg font-bold leading-none text-[#4a3732]">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[9px] uppercase tracking-[0.12em] text-[#a88895]">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-[#e8d8c8] bg-[#fdf6ec]/90 p-5 shadow-[0_18px_50px_-30px_rgba(90,55,40,0.5)] backdrop-blur-md">
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 shrink-0">
                <svg viewBox="0 0 36 36" className="h-20 w-20 -rotate-90">
                  <circle
                    cx="18"
                    cy="18"
                    r="15.5"
                    fill="none"
                    stroke="#f2e4d7"
                    strokeWidth="3.5"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="15.5"
                    fill="none"
                    stroke="#b04350"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    pathLength={100}
                    strokeDasharray={`${completion} 100`}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-[#4a3732]">
                  {completion}%
                </span>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#a88895]">
                  Kelengkapan Profil
                </p>
                <h3 className="mt-0.5 text-base font-bold text-[#4a3732]">
                  {completion === 100 ? "Profil Sempurna" : "Hampir Lengkap"}
                </h3>
                <p className="text-xs text-[#8b717c]">
                  {completedItems} dari {checklist.length} bagian terisi
                </p>
              </div>
            </div>

            <ul className="mt-4 space-y-2 border-t border-[#ecdfd2] pt-4">
              {checklist.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="flex items-center gap-2 text-[#6d5661]">
                    <span
                      className={`material-symbols-outlined text-base ${
                        item.done ? "text-[#6f8a6c]" : "text-[#c9a9a0]"
                      }`}
                    >
                      {item.done ? "check_circle" : "radio_button_unchecked"}
                    </span>
                    {item.label}
                  </span>
                  {item.done ? (
                    <span className="text-[9px] uppercase tracking-[0.12em] text-[#b9a4ac]">
                      Selesai
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveTab("profil")}
                      className="cursor-pointer text-[10px] font-semibold text-[#b04350] hover:underline"
                    >
                      Lengkapi
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-[#e8c4c0]/80 bg-gradient-to-br from-white/70 to-[#f9e5e2] p-5 shadow-[0_18px_50px_-30px_rgba(90,55,40,0.45)]">
            <span className="pointer-events-none absolute -bottom-4 -right-1 select-none font-mincho text-6xl text-[#c84a5b]/10">
              桜
            </span>
            <span className="font-mincho text-xl text-[#d9a0a8]">✿</span>
            <p className="mt-2 font-serif text-sm italic leading-relaxed text-[#7b4d60]">
              “Profil yang lengkap membuat kenanganmu lebih mudah ditemukan
              oleh kawan seangkatan.”
            </p>
            <p className="mt-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#a88895]">
              Nexorika Tips
            </p>
          </div>
        </aside>

        <div className="order-1 min-w-0 lg:order-2 lg:col-span-8">
          <div className="sticky top-24 z-30 rounded-3xl border border-[#e8d8c8] bg-[#fdf6ec]/90 p-1.5 shadow-[0_18px_50px_-30px_rgba(90,55,40,0.5)] backdrop-blur-md">
            <div className="flex gap-1">
              {TABS.map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    aria-pressed={isActive}
                    className={`relative flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl px-3 py-3 text-xs font-semibold transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-[#8b717c] hover:bg-[#f9e5e2] hover:text-[#b04350]"
                    }`}
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="kelola-tab-pill"
                        className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#b04350] to-[#d2727c] shadow-[0_8px_20px_-10px_rgba(176,67,80,0.7)]"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    ) : null}
                    <span className="material-symbols-outlined relative z-10 text-lg">
                      {tab.icon}
                    </span>
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div key={activeTab} className="animate-rise mt-5 rounded-3xl border border-[#e8d8c8] bg-[#fdf6ec]/90 p-5 shadow-[0_18px_50px_-30px_rgba(90,55,40,0.5)] backdrop-blur-md sm:p-7">
            {activeTab === "profil" ? (
              <div>
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <h2 className="text-lg font-bold text-[#4a3732]">
                      Identitas Anggota
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#8b717c]">
                      Data ini akan tampil pada katalog dan halaman profil
                      publik angkatan.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 self-start rounded-full border border-[#c9dfc6] bg-[#f1f8f0] px-3 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#4f7a58]">
                    <span className="material-symbols-outlined text-[13px]">
                      verified
                    </span>
                    Terverifikasi
                  </span>
                </div>

                <div className="mt-5 overflow-hidden rounded-2xl border border-[#ecdfd2]">
                  <div
                    className="relative h-40 cursor-grab touch-none select-none active:cursor-grabbing sm:h-48"
                    onPointerDown={startCoverPan}
                    onPointerMove={movePhotoPan}
                    onPointerUp={endPhotoPan}
                    onPointerCancel={endPhotoPan}
                  >
                    <Image
                      src={profile.cover}
                      alt="Pratinjau foto sampul"
                      fill
                      sizes="(min-width: 1024px) 60vw, 100vw"
                      className="object-cover"
                      style={{ objectPosition: `50% ${profile.coverPosY}%` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#3d2b35]/70 via-transparent to-transparent" />
                    <button
                      type="button"
                      onPointerDown={(event) => event.stopPropagation()}
                      onClick={() => coverInputRef.current?.click()}
                      className="absolute right-3 top-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/40 bg-white/90 px-3 py-2 text-[10px] font-semibold text-[#b04350] shadow-sm backdrop-blur-md transition-colors hover:bg-white"
                    >
                      <span className="material-symbols-outlined text-sm">
                        photo_camera
                      </span>
                      Ganti Sampul
                    </button>
                  </div>

                  <div className="flex items-end justify-between gap-4 bg-white/80 px-4 pb-4">
                    <div className="relative -mt-10">
                      <div
                        className="relative h-20 w-20 cursor-grab touch-none overflow-hidden rounded-2xl border-4 border-white bg-white shadow-lg select-none active:cursor-grabbing"
                        onPointerDown={startAvatarPan}
                        onPointerMove={movePhotoPan}
                        onPointerUp={endPhotoPan}
                        onPointerCancel={endPhotoPan}
                      >
                        <Image
                          src={profile.avatar}
                          alt={profile.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                          style={{
                            objectPosition: `50% ${profile.avatarPosY}%`,
                          }}
                        />
                      </div>
                      <button
                        type="button"
                        onPointerDown={(event) => event.stopPropagation()}
                        onClick={() => avatarInputRef.current?.click()}
                        aria-label="Ganti foto profil"
                        className="absolute -bottom-1 -right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-[#b04350] to-[#d2727c] text-white shadow-md transition-transform hover:scale-105"
                      >
                        <span className="material-symbols-outlined text-sm">
                          photo_camera
                        </span>
                      </button>
                    </div>
                    <p className="pb-1 text-right text-[10px] leading-relaxed text-[#a88895]">
                      JPG atau PNG
                      <br />
                      Maks 5 MB
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className={LABEL_CLASS}>
                      Geser Foto Profil (Atas–Bawah)
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={profile.avatarPosY}
                      onChange={(event) =>
                        setProfile((current) => ({
                          ...current,
                          avatarPosY: Number(event.target.value),
                        }))
                      }
                      className="mt-2 w-full accent-[#c84a5b]"
                      aria-label="Geser foto profil ke atas atau ke bawah"
                    />
                  </label>
                  <label className="block">
                    <span className={LABEL_CLASS}>
                      Geser Sampul (Atas–Bawah)
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={profile.coverPosY}
                      onChange={(event) =>
                        setProfile((current) => ({
                          ...current,
                          coverPosY: Number(event.target.value),
                        }))
                      }
                      className="mt-2 w-full accent-[#c84a5b]"
                      aria-label="Geser sampul ke atas atau ke bawah"
                    />
                  </label>
                </div>
                <p className="mt-2 text-[10px] leading-relaxed text-[#8b717c]">
                  Tips: seret foto ke atas/bawah langsung pada pratinjau,
                  atau gunakan penggeser ini, lalu klik Simpan Perubahan
                  agar posisi tersimpan.
                </p>

                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) =>
                    void handleProfileImage(event, "avatar")
                  }
                />
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) =>
                    void handleProfileImage(event, "cover")
                  }
                />

                <form onSubmit={saveProfile} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="profile-name" className={LABEL_CLASS}>
                        Nama Lengkap
                      </label>
                      <input
                        id="profile-name"
                        type="text"
                        value={profile.name}
                        onChange={(event) =>
                          updateProfile("name", event.target.value)
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label htmlFor="profile-nisn" className={LABEL_CLASS}>
                        NPM
                      </label>
                      <div className="relative">
                        <input
                          id="profile-nisn"
                          type="text"
                          value={profile.nisn}
                          readOnly
                          className={`${INPUT_CLASS} cursor-not-allowed bg-[#f2e4d7] pr-10 text-[#9d867d]`}
                        />
                        <span className="material-symbols-outlined pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-base text-[#b5766a]">
                          lock
                        </span>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="profile-class"
                        className={LABEL_CLASS}
                      >
                        Kelas
                      </label>
                      <input
                        id="profile-class"
                        type="text"
                        value={profile.classGroup}
                        onChange={(event) =>
                          updateProfile("classGroup", event.target.value)
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="profile-major"
                        className={LABEL_CLASS}
                      >
                        Jurusan
                      </label>
                      <input
                        id="profile-major"
                        type="text"
                        value={profile.major}
                        onChange={(event) =>
                          updateProfile("major", event.target.value)
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label htmlFor="profile-role" className={LABEL_CLASS}>
                        Peran / Spesialisasi
                      </label>
                      <input
                        id="profile-role"
                        type="text"
                        value={profile.role}
                        onChange={(event) =>
                          updateProfile("role", event.target.value)
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="profile-location"
                        className={LABEL_CLASS}
                      >
                        Lokasi
                      </label>
                      <input
                        id="profile-location"
                        type="text"
                        value={profile.location}
                        onChange={(event) =>
                          updateProfile("location", event.target.value)
                        }
                        placeholder="Kota, provinsi"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="profile-instagram"
                        className={LABEL_CLASS}
                      >
                        Instagram
                      </label>
                      <input
                        id="profile-instagram"
                        type="text"
                        value={profile.instagram}
                        onChange={(event) =>
                          updateProfile("instagram", event.target.value)
                        }
                        placeholder="@namapengguna"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label htmlFor="profile-email" className={LABEL_CLASS}>
                        Email
                      </label>
                      <input
                        id="profile-email"
                        type="email"
                        value={profile.email}
                        onChange={(event) =>
                          updateProfile("email", event.target.value)
                        }
                        placeholder="nama@nexorika.sch.id"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="profile-portfolio"
                        className={LABEL_CLASS}
                      >
                        Portofolio
                      </label>
                      <input
                        id="profile-portfolio"
                        type="url"
                        value={profile.portfolio}
                        onChange={(event) =>
                          updateProfile("portfolio", event.target.value)
                        }
                        placeholder="https://karyamu.com"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <div className="mb-1.5 flex items-center justify-between">
                        <label
                          htmlFor="profile-quote"
                          className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#654c57]"
                        >
                          Kutipan Kelulusan
                        </label>
                        <span className="text-[10px] text-[#b5766a]">
                          {profile.quote.length}/220
                        </span>
                      </div>
                      <textarea
                        id="profile-quote"
                        rows={4}
                        maxLength={220}
                        value={profile.quote}
                        onChange={(event) =>
                          updateProfile("quote", event.target.value)
                        }
                        className={`${INPUT_CLASS} resize-none leading-relaxed`}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-3 border-t border-[#ecdfd2] pt-5 sm:flex-row sm:items-center">
                    <p className="flex items-start gap-1.5 text-[10px] leading-relaxed text-[#a88895]">
                      <span className="material-symbols-outlined text-sm text-[#c84a5b]">
                        info
                      </span>
                      NPM hanya dapat diubah oleh panitia buku tahunan.
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={resetProfile}
                        className="cursor-pointer rounded-xl border border-[#e8d8c8] bg-white px-4 py-2.5 text-xs font-semibold text-[#8b717c] transition-colors hover:bg-[#f9e5e2] hover:text-[#b04350]"
                      >
                        Batalkan
                      </button>
                      <button
                        type="submit"
                        className="shine-btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-5 py-2.5 text-xs font-bold text-white shadow-[0_10px_25px_-10px_rgba(176,67,80,0.65)] transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                      >
                        <span className="relative z-10">Simpan Perubahan</span>
                        <span className="material-symbols-outlined relative z-10 text-base">
                          save
                        </span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            ) : null}

            {activeTab === "berkas" ? (
              <div>
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <h2 className="text-lg font-bold text-[#4a3732]">
                      Penyimpanan &amp; Berkas
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#8b717c]">
                      Kelola foto dan dokumen yang kamu unggah ke arsip
                      angkatan.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#ecdfd2] bg-white px-3 py-1 text-[10px] font-semibold text-[#b04350]">
                    <span className="material-symbols-outlined text-[14px]">
                      folder
                    </span>
                    {files.length} berkas
                  </span>
                </div>

                <div className="mt-5 rounded-2xl border border-[#ecdfd2] bg-white/60 p-4">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="flex items-center gap-1.5 font-semibold text-[#654c57]">
                      <span className="material-symbols-outlined text-base text-[#b04350]">
                        cloud
                      </span>
                      Ruang Penyimpanan
                    </span>
                    <span className="text-[10px] text-[#a88895]">
                      {formatBytes(usedBytes)} / {formatBytes(storageQuotaBytes)}
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#b04350] to-[#d2727c] transition-[width] duration-500"
                      style={{ width: `${Math.max(usedPercent, 2)}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[10px] text-[#a88895]">
                    {usedPercent.toFixed(1).replace(".", ",")}% terpakai • Sisa{" "}
                    {formatBytes(remainingBytes)}
                  </p>
                </div>

                <div
                  onDragEnter={(event) => {
                    event.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={(event) => {
                    if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
                      return;
                    }
                    setIsDragging(false);
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    setIsDragging(false);
                    void handleFiles(event.dataTransfer.files);
                  }}
                  className={`mt-4 rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
                    isDragging
                      ? "border-[#b04350] bg-[#f9e5e2]"
                      : "border-[#e8d8c8] bg-white/60"
                  }`}
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#b04350] to-[#d2727c] text-white shadow-md">
                    <span className="material-symbols-outlined text-2xl">
                      cloud_upload
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[#4a3732]">
                    Tarik &amp; lepas berkas ke sini
                  </p>
                  <p className="mt-1 text-[11px] text-[#a88895]">
                    atau pilih langsung dari perangkatmu
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#c84a5b]/45 bg-white px-4 py-2 text-xs font-bold text-[#b04350] shadow-sm transition-colors hover:bg-[#f9e5e2]"
                  >
                    <span className="material-symbols-outlined text-base">
                      add
                    </span>
                    Pilih Berkas
                  </button>
                  <p className="mt-2 text-[10px] text-[#b5766a]">
                    JPG, PNG, PDF, CSV, TXT • Maks 20 MB per berkas
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*,.pdf,.csv,.txt,.doc,.docx"
                    className="hidden"
                    onChange={(event) => {
                      void handleFiles(event.target.files);
                      event.target.value = "";
                    }}
                  />
                </div>

                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
                    {(
                      [
                        { key: "all" as const, label: "Semua" },
                        ...FILE_CATEGORIES.map((category) => ({
                          key: category,
                          label: category,
                        })),
                      ] satisfies { key: "all" | FileCategory; label: string }[]
                    ).map((filter) => {
                      const count =
                        filter.key === "all"
                          ? files.length
                          : files.filter(
                              (file) => file.category === filter.key,
                            ).length;
                      const isActive = fileFilter === filter.key;

                      return (
                        <button
                          key={filter.key}
                          type="button"
                          onClick={() => setFileFilter(filter.key)}
                          aria-pressed={isActive}
                          className={`flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs transition-all ${
                            isActive
                              ? "border-[#c84a5b]/45 bg-[#b04350] font-semibold text-white shadow-sm"
                              : "border-[#e8d8c8] bg-white/70 text-[#8b717c] hover:border-[#c84a5b]/30 hover:text-[#b04350]"
                          }`}
                        >
                          {filter.label}
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[9px] ${
                              isActive
                                ? "bg-white/20 text-white"
                                : "bg-[#f5e9ec] text-[#a88895]"
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative sm:w-60">
                    <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base text-[#b5766a]">
                      search
                    </span>
                    <input
                      type="text"
                      value={fileQuery}
                      onChange={(event) => setFileQuery(event.target.value)}
                      placeholder="Cari nama berkas..."
                      className="w-full rounded-xl border border-[#e8d8c8] bg-white/80 py-2.5 pl-9 pr-8 text-xs text-[#4a3732] outline-none transition-all placeholder:text-[#c0a9a0] focus:border-[#c84a5b]/50 focus:bg-white focus:ring-4 focus:ring-[#c84a5b]/10"
                    />
                    {fileQuery ? (
                      <button
                        type="button"
                        onClick={() => setFileQuery("")}
                        aria-label="Hapus pencarian berkas"
                        className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-2.5 text-[#b5766a] transition-colors hover:text-[#b04350]"
                      >
                        <span className="material-symbols-outlined text-sm">
                          close
                        </span>
                      </button>
                    ) : null}
                  </div>
                </div>

                {visibleFiles.length ? (
                  <div className="mt-4 grid grid-cols-1 gap-3 xl:grid-cols-2">
                    {visibleFiles.map((file) => (
                      <FileCard
                        key={file.id}
                        file={file}
                        onPreview={setPreviewFile}
                        onApplyAvatarFromFile={applyAvatarFromFile}
                        onRemove={removeFile}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="mt-4 rounded-2xl border border-dashed border-[#dcc3b0] bg-[#fdf6ec]/70 p-8 text-center">
                    <span className="material-symbols-outlined text-3xl text-[#c9a9a0]">
                      folder_off
                    </span>
                    <h3 className="mt-2 text-sm font-bold text-[#4a3732]">
                      Tidak ada berkas yang cocok
                    </h3>
                    <p className="mt-1 text-xs text-[#a88895]">
                      Coba kata kunci lain atau ubah filter kategori.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setFileQuery("");
                        setFileFilter("all");
                      }}
                      className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#e8d8c8] bg-white px-3.5 py-2 text-xs font-semibold text-[#b04350] transition-colors hover:bg-[#f9e5e2]"
                    >
                      <span className="material-symbols-outlined text-sm">
                        restart_alt
                      </span>
                      Reset Filter
                    </button>
                  </div>
                )}

                <p className="mt-4 flex items-start gap-1.5 text-[10px] leading-relaxed text-[#a88895]">
                  <span className="material-symbols-outlined text-sm text-[#c84a5b]">
                    verified_user
                  </span>
                  Berkas disimpan secara privat. Hanya kamu dan panitia yang
                  dapat mengakses arsip ini.
                </p>
              </div>
            ) : null}

            {activeTab === "privasi" ? (
              <div>
                <div>
                  <h2 className="text-lg font-bold text-[#4a3732]">
                    Privasi &amp; Keamanan
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#8b717c]">
                    Atur siapa yang boleh melihat profil dan berinteraksi
                    dengan halaman kenanganmu.
                  </p>
                </div>

                <div className="mt-5 space-y-3">
                  {PRIVACY_ITEMS.map((item) => {
                    const isChecked = privacy[item.key];
                    return (
                      <div
                        key={item.key}
                        className="flex items-start justify-between gap-4 rounded-2xl border border-[#e8d8c8] bg-white/70 p-4"
                      >
                        <div className="flex items-start gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f9e5e2] text-[#b04350]">
                            <span className="material-symbols-outlined text-lg">
                              {item.icon}
                            </span>
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-[#4a3732]">
                              {item.label}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-[#8b717c]">
                              {item.description}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isChecked}
                          aria-label={item.label}
                          onClick={() =>
                            setPrivacy((current) => ({
                              ...current,
                              [item.key]: !current[item.key],
                            }))
                          }
                          className={`relative mt-0.5 h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                            isChecked ? "bg-[#b04350]" : "bg-[#e5d5cc]"
                          }`}
                        >
                          <span
                            className={`absolute left-0 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                              isChecked
                                ? "translate-x-[22px]"
                                : "translate-x-0.5"
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 rounded-2xl border border-[#e8d8c8] bg-white/60 p-5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#b04350] shadow-sm">
                        <span className="material-symbols-outlined text-lg">
                          key
                        </span>
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#4a3732]">
                          Keamanan Akun
                        </p>
                        <p className="mt-0.5 text-xs text-[#8b717c]">
                          Kata sandi terakhir diubah 3 bulan lalu.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        notify("Tautan ubah kata sandi dikirim ke emailmu")
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-xl border border-[#c84a5b]/45 bg-white px-4 py-2 text-xs font-semibold text-[#b04350] transition-colors hover:bg-[#f9e5e2]"
                    >
                      <span className="material-symbols-outlined text-base">
                        lock_reset
                      </span>
                      Ubah Kata Sandi
                    </button>
                  </div>
                </div>

                <div className="mt-4 rounded-2xl border border-[#f0c9c4] bg-[#fff3f1] p-5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#ba1a1a] shadow-sm">
                        <span className="material-symbols-outlined text-lg">
                          person_off
                        </span>
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#7a2a25]">
                          Nonaktifkan Profil
                        </p>
                        <p className="mt-0.5 text-xs text-[#a86b64]">
                          Profil akan disembunyikan dari katalog angkatan.
                          Tindakan ini memerlukan persetujuan panitia.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        notify("Permintaan penonaktifan dikirim ke panitia")
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-xl border border-[#e3b3ad] bg-white px-4 py-2 text-xs font-semibold text-[#ba1a1a] transition-colors hover:bg-[#fff3f1]"
                    >
                      Ajukan Penonaktifan
                    </button>
                  </div>
                </div>

                <div className="mt-6 flex justify-end border-t border-[#ecdfd2] pt-5">
                  <button
                    type="button"
                    onClick={savePrivacy}
                    className="shine-btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-5 py-2.5 text-xs font-bold text-white shadow-[0_10px_25px_-10px_rgba(176,67,80,0.65)] transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                  >
                    <span className="relative z-10">Simpan Pengaturan</span>
                    <span className="material-symbols-outlined relative z-10 text-base">
                      shield
                    </span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {toast ? (
        <div
          key={toast.id}
          className="animate-rise pointer-events-none fixed bottom-5 right-5 z-[95] flex max-w-sm items-center gap-3 rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-[0_20px_50px_-20px_rgba(74,45,64,0.45)] backdrop-blur-xl"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#b04350] to-[#d2727c] text-white">
            <span className="material-symbols-outlined text-lg">check</span>
          </span>
          <p className="text-xs font-medium text-[#4a3732]">{toast.message}</p>
        </div>
      ) : null}

      <AnimatePresence initial={false}>
        {previewFile && previewFile.kind === "image" && previewFile.src ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewFile.name}
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
        >
          <motion.button
            type="button"
            aria-label="Tutup pratinjau"
            onClick={() => setPreviewFile(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 cursor-default bg-[#1a1014]/85 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: "spring", stiffness: 240, damping: 24 }}
            className="relative flex w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#fdf6ec] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.7)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#ecdfd2] px-5 py-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#4a3732]">
                  {previewFile.name}
                </p>
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#a88895]">
                  {previewFile.category} • {formatBytes(previewFile.sizeBytes)}{" "}
                  • {previewFile.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                aria-label="Tutup"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#e8d8c8] bg-white text-[#8b717c] transition-colors hover:bg-[#f9e5e2] hover:text-[#b04350]"
              >
                <span className="material-symbols-outlined text-base">
                  close
                </span>
              </button>
            </div>

            <div className="relative h-[50vh] w-full bg-[#2c1a1d]">
              <Image
                src={previewFile.src}
                alt={previewFile.name}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <p className="text-[11px] text-[#a88895]">
                Pratinjau berkas dari arsip pribadimu.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => applyAvatarFromFile(previewFile)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#e8d8c8] bg-white px-3.5 py-2 text-xs font-semibold text-[#b04350] transition-colors hover:bg-[#f9e5e2]"
                >
                  <span className="material-symbols-outlined text-base">
                    account_circle
                  </span>
                  Jadikan Foto Profil
                </button>
                <a
                  href={previewFile.src}
                  download={previewFile.name}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#b04350] to-[#d2727c] px-3.5 py-2 text-xs font-bold text-white shadow-[0_8px_20px_-10px_rgba(176,67,80,0.7)]"
                >
                  <span className="material-symbols-outlined text-base">
                    download
                  </span>
                  Unduh
                </a>
              </div>
            </div>
          </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
