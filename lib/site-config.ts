import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "./db";
import { ALBUM_CATEGORIES } from "./yearbook";

export type TimelineItem = {
  year: string;
  title: string;
  text: string;
};

export type LecturerItem = {
  name: string;
  role: string;
  imageUrl?: string;
};

export type SiteConfig = {
  timeline: TimelineItem[];
  albumCategories: string[];
  lecturers: LecturerItem[];
  contactEmail: string;
  defaultCover: string;
  mediaQuotaBytes: number;
  academicYear: string;
};

const DEFAULT_TIMELINE: TimelineItem[] = [
  {
    year: "2023",
    title: "Awal Perjalanan",
    text: "Langkah pertama sebagai mahasiswa Teknik Informatika Universitas Indraprasta PGRI. Makrab di Villa Puncak, Bogor membuka empat tahun kebersamaan Kelas R71.",
  },
  {
    year: "2024",
    title: "Tumbuh Bersama",
    text: "Makrab sekaligus touring ke Cisarua, Bogor, dan momen foto bersama Ibu Dosen yang mempererat ikatan sekelas.",
  },
  {
    year: "2025",
    title: "Musim Kenangan",
    text: "Makrab dan bakar-bakar di Cibubur, plus catatan manis: kelompok kami menjadi juara lomba membuat video promosi oleh Tim Fatorika.",
  },
  {
    year: "2026",
    title: "Menuju Garis Akhir",
    text: "Fokus pada tugas akhir dan persiapan sidang — bab yang sedang ditulis bersama.",
  },
  {
    year: "2027",
    title: "Bunga Mekar (Segera Hadir)",
    text: "Wisuda dan penutup perjalanan empat tahun Kelas R71. Halaman ini akan dilengkapi setelah momennya tiba.",
  },
];

function parseArray<T>(raw: string | undefined, fallback: T[]): T[] {
  if (!raw) return fallback;
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as T[])
      : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Satu sumber kebenaran untuk konten yang dulu di-hardcode di komponen.
 * Nilai diambil dari tabel `app_settings` (Supabase/Postgres) dan bisa diubah
 * lewat seed/migrasi tanpa menyentuh kode.
 */
export async function getSiteConfig(): Promise<SiteConfig> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");

  const keys = [
    "site_timeline",
    "site_album_categories",
    "site_lecturers",
    "site_contact_email",
    "site_default_cover",
    "media_quota_mb",
    "academic_year",
  ];

  const rows = await prisma.appSetting.findMany({
    where: { key: { in: keys } },
  });
  const values = new Map(rows.map((row) => [row.key, row.value]));
  const quotaMb = Number(values.get("media_quota_mb") ?? 20480);

  return {
    timeline: parseArray<TimelineItem>(
      values.get("site_timeline"),
      DEFAULT_TIMELINE,
    ),
    albumCategories: parseArray<string>(
      values.get("site_album_categories"),
      [...ALBUM_CATEGORIES],
    ),
    lecturers: parseArray<LecturerItem>(values.get("site_lecturers"), []),
    contactEmail:
      values.get("site_contact_email") ?? "panitia@nexorika.sch.id",
    defaultCover:
      values.get("site_default_cover") ?? "/images/japanese-school.png",
    mediaQuotaBytes:
      Number.isFinite(quotaMb) && quotaMb > 0
        ? Math.round(quotaMb * 1024 * 1024)
        : 20480 * 1024 * 1024,
    academicYear: values.get("academic_year") ?? "2023–2027",
  };
}
