import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "./db";
import { getSiteConfig } from "./site-config";
import { createAdminClient } from "./supabase/admin";
import type {
  AdminAlbumView,
  AdminStudentView,
  AlbumDetailData,
  AlbumSummary,
  EditableProfile,
  ManagedFileItem,
  PrivacySettingsData,
  SignatureEntryView,
  StudentSummary,
} from "./yearbook";

export type { AdminAlbumView, AdminStudentView } from "./yearbook";

type StudentRow = {
  id: string;
  nisn: string;
  name: string;
  classGroup: string;
  major: string;
  roleTitle: string;
  quote: string;
  imageUrl: string;
  avatarPosY: number;
  instagramUrl: string | null;
  portfolioUrl: string | null;
  email: string | null;
  location: string | null;
  verification: "VERIFIED" | "PENDING";
};

type AlbumRow = {
  slug: string;
  title: string;
  jp: string;
  category: string;
  date: Date;
  location: string;
  description: string;
  coverUrl: string;
  featured: boolean;
  status: "DRAFT" | "PUBLISHED";
  photos: { url: string; caption: string }[];
  contributors: { studentId: string }[];
};

const studentSelect = {
  id: true,
  nisn: true,
  name: true,
  classGroup: true,
  major: true,
  roleTitle: true,
  quote: true,
  imageUrl: true,
  avatarPosY: true,
  instagramUrl: true,
  portfolioUrl: true,
  email: true,
  location: true,
  verification: true,
} as const;

// Profil publik: mahasiswa tanpa baris privasi dianggap publik (default);
// yang mematikan profil publiknya sendiri dilewati dari tampilan publik.
const publicStudentWhere = {
  OR: [
    { privacy: { is: null } },
    { privacy: { is: { publicProfile: true } } },
  ],
};

function mapStudent(row: StudentRow): StudentSummary {
  return {
    id: row.id,
    nisn: row.nisn,
    name: row.name,
    classGroup: row.classGroup,
    major: row.major,
    role: row.roleTitle,
    quote: row.quote,
    image: row.imageUrl,
    avatarPosY: row.avatarPosY,
    instagramUrl: row.instagramUrl ?? undefined,
    portfolioUrl: row.portfolioUrl ?? undefined,
    verification:
      row.verification === "VERIFIED" ? ("verified" as const) : ("pending" as const),
  };
}

const displayDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const monthYearFormatter = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const shortDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatDisplayDate(date: Date) {
  return displayDateFormatter.format(date);
}

function formatMonthYear(date: Date) {
  return monthYearFormatter.format(date);
}

function toDateISO(date: Date) {
  return date.toISOString().slice(0, 10);
}

function mapAlbum(row: AlbumRow): AlbumSummary {
  return {
    id: row.slug,
    title: row.title,
    jp: row.jp,
    category: row.category,
    date: formatDisplayDate(row.date),
    dateISO: toDateISO(row.date),
    location: row.location,
    description: row.description,
    cover: row.coverUrl,
    photoCount: row.photos.length,
    photos: row.photos.map((photo) => ({
      src: photo.url,
      caption: photo.caption,
    })),
    contributorIds: row.contributors.map((contributor) => contributor.studentId),
    featured: row.featured,
  };
}

const albumInclude = {
  photos: { orderBy: { sortOrder: "asc" as const }, select: { url: true, caption: true } },
  contributors: { select: { studentId: true } },
} as const;

export async function getStudents(): Promise<StudentSummary[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('students')

  const rows = await prisma.student.findMany({
    where: { verification: "VERIFIED", ...publicStudentWhere },
    orderBy: { nisn: "asc" },
    select: studentSelect,
  });
  return rows.map(mapStudent);
}

export async function getStudentByNisn(
  nisn: string,
): Promise<StudentSummary | null> {
  'use cache'
  cacheLife('hours')
  cacheTag('students', `student-${nisn}`)

  // Hanya profil terverifikasi yang boleh tampil di katalog publik.
  const row = await prisma.student.findFirst({
    where: { nisn, verification: "VERIFIED", ...publicStudentWhere },
    select: studentSelect,
  });
  return row ? mapStudent(row) : null;
}

export async function getPublishedAlbums(): Promise<AlbumSummary[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('albums')

  const rows = await prisma.album.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { date: "desc" },
    include: albumInclude,
  });
  return rows.map(mapAlbum);
}

export async function getAlbumBySlug(
  slug: string,
): Promise<AlbumDetailData | null> {
  'use cache'
  cacheLife('hours')
  cacheTag('albums', `album-${slug}`)

  const row = await prisma.album.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      photos: { orderBy: { sortOrder: "asc" }, select: { url: true, caption: true } },
      contributors: {
        where: {
          student: { verification: "VERIFIED", ...publicStudentWhere },
        },
        include: { student: { select: studentSelect } },
      },
    },
  });
  if (!row) return null;

  return {
    ...mapAlbum(row),
    contributors: row.contributors.map((entry) => mapStudent(entry.student)),
  };
}

export async function getRelatedAlbums(
  slug: string,
  category: string,
): Promise<AlbumSummary[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('albums', `related-${slug}`)

  const rows = await prisma.album.findMany({
    where: { status: "PUBLISHED", slug: { not: slug } },
    orderBy: { date: "desc" },
    include: albumInclude,
  });
  const mapped = rows.map(mapAlbum);
  const sameCategory = mapped.filter((album) => album.category === category);
  const others = mapped.filter((album) => album.category !== category);
  return [...sameCategory, ...others].slice(0, 3);
}

export async function getAlbumNeighbors(dateISO: string) {
  'use cache'
  cacheLife('hours')
  cacheTag('albums', `neighbors-${dateISO}`)

  const date = new Date(dateISO);
  const [newer, older] = await Promise.all([
    prisma.album.findFirst({
      where: { status: "PUBLISHED", date: { gt: date } },
      orderBy: { date: "asc" },
      select: { slug: true, title: true },
    }),
    prisma.album.findFirst({
      where: { status: "PUBLISHED", date: { lt: date } },
      orderBy: { date: "desc" },
      select: { slug: true, title: true },
    }),
  ]);

  return {
    newer: newer ? { id: newer.slug, title: newer.title } : null,
    older: older ? { id: older.slug, title: older.title } : null,
  };
}

export async function getSignatures(): Promise<SignatureEntryView[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('signatures')

  const rows = await prisma.signature.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      targetStudent: {
        select: {
          id: true,
          nisn: true,
          name: true,
          privacy: { select: { publicProfile: true } },
        },
      },
    },
  });
  return rows.map((row) => {
    const target =
      row.targetStudent?.privacy?.publicProfile === false
        ? null
        : row.targetStudent;
    return {
      id: row.id,
      name: row.name,
      classGroup: row.classGroup,
      message: row.message,
      toStudentId: target?.id ?? undefined,
      toName: target?.name ?? undefined,
      targetNisn: target?.nisn ?? undefined,
      dateLabel: displayDateFormatter.format(row.createdAt),
    };
  });
}

export async function getTotalStudentCount(): Promise<number> {
  'use cache'
  cacheLife('hours')
  cacheTag('students')

  return prisma.student.count();
}

export async function getBerandaData() {
  'use cache'
  cacheLife('hours')
  cacheTag('students', 'albums', 'signatures')

  const [featuredStudents, allStudentsCount] = await Promise.all([
    prisma.student.findMany({
      where: { verification: "VERIFIED", ...publicStudentWhere },
      orderBy: { nisn: "asc" },
      take: 3,
      select: studentSelect,
    }),
    // Total seluruh mahasiswa (termasuk pending/privat) sebagai penyebut
    // persentase terkonfirmasi; verifiedCount di bawah tetap yang publik.
    prisma.student.count(),
  ]);

  const [
    quoteRow,
    publishedAlbumCount,
    totalPhotos,
    signatureCount,
    verifiedCount,
    momentRows,
  ] = await Promise.all([
      prisma.student.findFirst({
        where: { verification: "VERIFIED", ...publicStudentWhere },
        orderBy: { nisn: "asc" },
        skip: 3,
        select: studentSelect,
      }),
      prisma.album.count({ where: { status: "PUBLISHED" } }),
      prisma.albumPhoto.count({ where: { album: { status: "PUBLISHED" } } }),
      prisma.signature.count(),
      prisma.student.count({ where: { verification: "VERIFIED", ...publicStudentWhere } }),
      prisma.album.findMany({
        where: { status: "PUBLISHED" },
        orderBy: [{ featured: "desc" }, { date: "desc" }],
        take: 5,
        select: {
          slug: true,
          title: true,
          category: true,
          date: true,
          coverUrl: true,
          featured: true,
        },
      }),
    ]);

  const quoteStudentRow = quoteRow ?? featuredStudents[0] ?? null;

  return {
    featuredStudents: featuredStudents.map(mapStudent),
    quoteStudent: quoteStudentRow ? mapStudent(quoteStudentRow) : null,
    stats: {
      totalStudents: allStudentsCount,
      verifiedStudents: verifiedCount,
      publishedAlbums: publishedAlbumCount,
      totalPhotos,
      signatures: signatureCount,
    },
    moments: momentRows.map((album) => ({
      title: album.title,
      slug: album.slug,
      tag: album.category,
      date: formatMonthYear(album.date),
      image: album.coverUrl,
      featured: album.featured,
    })),
  };
}

type KelolaInitialData = {
  profile: EditableProfile;
  files: ManagedFileItem[];
  privacy: PrivacySettingsData;
  albumCount: number;
  signatureCount: number;
  storageQuotaBytes: number;
};

function handleFromInstagramUrl(url: string | null) {
  if (!url) return "";
  const path = url.replace(/\/+$/, "").split("/").pop() ?? "";
  return path ? `@${path}` : "";
}

export async function getKelolaInitialData(
  studentId?: string,
): Promise<KelolaInitialData | null> {
  // `studentId` berasal dari sesi Supabase Auth. Fallback findFirst hanya
  // dipakai saat seed/demo tanpa login.
  const [config, student] = await Promise.all([
    getSiteConfig(),
    prisma.student.findFirst({
      where: studentId ? { id: studentId } : undefined,
      orderBy: { nisn: "asc" },
      include: {
        privacy: true,
        managedFiles: { orderBy: { createdAt: "desc" } },
      },
    }),
  ]);
  if (!student) return null;

  const [albumCount, signatureCount] = await Promise.all([
    prisma.album.count(),
    prisma.signature.count(),
  ]);

  // Bucket `kelola-files` bersifat privat: tautan harus ditandatangani ulang
  // setiap halaman dibuka agar tidak kedaluwarsa.
  const admin = createAdminClient();
  const files = await Promise.all(
    student.managedFiles.map(async (file) => {
      let url = file.url;
      if (file.storageKey) {
        const { data } = await admin.storage
          .from("kelola-files")
          .createSignedUrl(file.storageKey, 60 * 60);
        if (data?.signedUrl) url = data.signedUrl;
      }
      return {
        id: file.id,
        name: file.name,
        category: file.category as "Foto" | "Dokumen",
        kind: file.kind as "image" | "document",
        sizeBytes: file.sizeBytes,
        date: shortDateFormatter.format(file.createdAt),
        src: url || undefined,
      };
    }),
  );

  return {
    profile: {
      name: student.name,
      nisn: student.nisn,
      classGroup: student.classGroup,
      major: student.major,
      role: student.roleTitle,
      quote: student.quote,
      instagram: handleFromInstagramUrl(student.instagramUrl),
      email: student.email ?? "",
      portfolio: student.portfolioUrl ?? "",
      location: student.location ?? "",
      avatar: student.imageUrl,
      cover: student.coverUrl ?? config.defaultCover,
      avatarPosY: student.avatarPosY,
      coverPosY: student.coverPosY,
    },
    files,
    privacy: student.privacy
      ? {
          publicProfile: student.privacy.publicProfile,
          signatures: student.privacy.signatures,
          downloads: student.privacy.downloads,
          notifications: student.privacy.notifications,
        }
      : {
          publicProfile: true,
          signatures: true,
          downloads: false,
          notifications: true,
        },
    albumCount,
    signatureCount,
    storageQuotaBytes: config.mediaQuotaBytes,
  };
}

function relativeTimeLabel(date: Date) {
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "Baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Kemarin";
  return `${days} hari lalu`;
}

type AdminInitialData = {
  students: AdminStudentView[];
  albums: AdminAlbumView[];
  activities: {
    id: string;
    kind: "student" | "album" | "upload" | "review";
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
};

export async function getAdminInitialData(): Promise<AdminInitialData> {
  const [studentRows, albumRows, auditRows, settingRows, fileGroups, adminUser, firstStudent, config] =
    await Promise.all([
      prisma.student.findMany({
        orderBy: { nisn: "asc" },
        select: studentSelect,
      }),
      prisma.album.findMany({
        orderBy: { date: "desc" },
        include: {
          photos: { select: { url: true, caption: true } },
          contributors: { select: { studentId: true } },
        },
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.appSetting.findMany({
        where: { key: { startsWith: "media_" } },
      }),
      prisma.managedFile.groupBy({
        by: ["kind"],
        _sum: { sizeBytes: true },
      }),
      prisma.user.findFirst({
        where: { role: "ADMIN" },
        select: { name: true },
      }),
      prisma.student.findFirst({
        orderBy: { nisn: "asc" },
        select: { imageUrl: true },
      }),
      getSiteConfig(),
    ]);

  const settingMap = new Map(settingRows.map((row) => [row.key, row.value]));
  const rawQuotaMb = Number(settingMap.get("media_quota_mb"));
  const quotaMb = Number.isFinite(rawQuotaMb) && rawQuotaMb > 0
    ? rawQuotaMb
    : config.mediaQuotaBytes / (1024 * 1024);
  const bytesByKind = new Map(
    fileGroups.map((group) => [group.kind, group._sum.sizeBytes ?? 0]),
  );
  const photoMb = (bytesByKind.get("image") ?? 0) / (1024 * 1024);
  const documentMb = (bytesByKind.get("document") ?? 0) / (1024 * 1024);

  return {
    students: studentRows.map((row) => ({
      ...mapStudent(row),
      verification:
        row.verification === "VERIFIED" ? ("verified" as const) : ("pending" as const),
    })),
    albums: albumRows.map((row) => ({
      ...mapAlbum(row),
      status: (row.status === "PUBLISHED" ? "published" : "draft") as
        | "published"
        | "draft",
    })),
    activities: auditRows.map((row) => ({
      id: row.id,
      kind: row.kind as "student" | "album" | "upload" | "review",
      title: row.title,
      detail: row.detail,
      time: relativeTimeLabel(row.createdAt),
    })),
    mediaStorage: {
      usedMb: photoMb + documentMb,
      quotaMb,
      photoMb,
      documentMb,
    },
    adminProfile: {
      name: adminUser?.name ?? "Panitia Nexorika",
      role: "Admin • Panitia Buku Tahunan",
      avatar: firstStudent?.imageUrl ?? config.defaultCover,
    },
  };
}
