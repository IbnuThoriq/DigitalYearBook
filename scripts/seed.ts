import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { AlbumStatus, VerificationStatus } from "@prisma/client";
import type { User as SupabaseAuthUser } from "@supabase/supabase-js";
import { prisma } from "../lib/db";
import { createAdminClient } from "../lib/supabase/admin";

type SeedStudent = {
  id: number;
  name: string;
  nisn: string;
  classGroup: string;
  major: string;
  role: string;
  quote: string;
  image: string;
  instagramUrl?: string;
  portfolioUrl?: string;
};

type SeedAlbum = {
  id: string;
  title: string;
  jp: string;
  category: string;
  dateISO: string;
  location: string;
  description: string;
  cover: string;
  photos: { src: string; caption: string }[];
  contributorIds: number[];
  featured?: boolean;
};

type SeedData = {
  students: SeedStudent[];
  albums: SeedAlbum[];
  galleryPhotos: { src: string; title: string; date: string; albumId: string }[];
  signatures: {
    id: string;
    name: string;
    classGroup: string;
    message: string;
    toStudentId?: number;
    toName?: string;
    dateLabel: string;
  }[];
  initialFiles: {
    id: string;
    name: string;
    category: string;
    kind: string;
    sizeBytes: number;
    date: string;
    src?: string;
  }[];
  activities: { id: string; kind: string; title: string; detail: string; time: string }[];
  mediaStorage: { usedMb: number; quotaMb: number; photoMb: number; coverMb: number; documentMb: number };
  demoProfile: { email: string; location: string };
  adminStudents: { nisn: string; verification: string }[];
  adminAlbums: { id: string; status: string; featured: boolean }[];
};

const seedData = JSON.parse(
  readFileSync(new URL("./seed-data.json", import.meta.url), "utf8"),
) as SeedData;

const STUDENTS_DATA = seedData.students;
const ALBUMS = seedData.albums;
const GALLERY_PHOTOS = seedData.galleryPhotos;
const SIGNATURES = seedData.signatures;
const INITIAL_FILES = seedData.initialFiles;
const INITIAL_ACTIVITIES = seedData.activities;
const MEDIA_STORAGE = seedData.mediaStorage;
const DEMO_PROFILE = seedData.demoProfile;

const supabaseAdmin = createAdminClient();

const SISWA_PASSWORD = process.env.SEED_SISWA_PASSWORD ?? "siswa123";
const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL ?? "panitia@nexorika.sch.id";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "admin123";
const DEMO_INVITE_CODE = "NEXORIKA2025";

async function findAuthUserByEmail(
  email: string,
): Promise<SupabaseAuthUser | null> {
  let page = 1;
  for (;;) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({
      page,
      perPage: 100,
    });
    if (error) throw error;
    const found = data.users.find((user) => user.email === email);
    if (found) return found;
    if (data.users.length < 100) return null;
    page += 1;
  }
}

async function ensureAuthUser({
  email,
  password,
  role,
  fullName,
}: {
  email: string;
  password: string;
  role: "SISWA" | "ADMIN";
  fullName: string;
}) {
  const appMetadata = { role };
  const userMetadata = { full_name: fullName };

  const existing = await findAuthUserByEmail(email);
  if (existing) {
    const { error } = await supabaseAdmin.auth.admin.updateUserById(
      existing.id,
      {
        password,
        email_confirm: true,
        app_metadata: appMetadata,
        user_metadata: userMetadata,
      },
    );
    if (error) throw error;
    return existing.id;
  }

  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: appMetadata,
    user_metadata: userMetadata,
  });
  if (error || !data.user) {
    throw error ?? new Error("Gagal membuat pengguna auth untuk " + email);
  }
  return data.user.id;
}

const MONTHS_ID: Record<string, number> = {
  Januari: 0,
  Februari: 1,
  Maret: 2,
  April: 3,
  Mei: 4,
  Juni: 5,
  Juli: 6,
  Agustus: 7,
  September: 8,
  Oktober: 9,
  November: 10,
  Desember: 11,
};

const MONTHS_SHORT_ID: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  Mei: 4,
  Jun: 5,
  Jul: 6,
  Agu: 7,
  Sep: 8,
  Okt: 9,
  Nov: 10,
  Des: 11,
};

function parseMonthYearLabel(label: string) {
  const [monthName, yearRaw] = label.split(" ");
  const month = MONTHS_ID[monthName];
  const year = Number(yearRaw);
  if (month === undefined || !year) return new Date();
  return new Date(Date.UTC(year, month, 1));
}

function parseShortIndonesianDate(label: string) {
  const parts = label.split(" ");
  if (parts.length !== 3) return new Date();
  const day = Number(parts[0]);
  const month = MONTHS_SHORT_ID[parts[1]];
  const year = Number(parts[2]);
  if (!day || month === undefined || !year) return new Date();
  return new Date(Date.UTC(year, month, day));
}

async function main() {
  // --- Admin panitia -------------------------------------------------------
  const adminAuthId = await ensureAuthUser({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    role: "ADMIN",
    fullName: "Panitia Nexorika",
  });
  await prisma.user.upsert({
    where: { id: adminAuthId },
    create: { id: adminAuthId, email: ADMIN_EMAIL, name: "Panitia Nexorika", role: "ADMIN" },
    update: { email: ADMIN_EMAIL, name: "Panitia Nexorika", role: "ADMIN" },
  });

  // --- Siswa ---------------------------------------------------------------
  const verificationByNisn = new Map(
    seedData.adminStudents.map((student) => [
      student.nisn,
      student.verification,
    ]),
  );
  const studentIdByNumericId = new Map<number, string>();

  for (const student of STUDENTS_DATA) {
    const email = `${student.nisn}@students.nexorika.sch.id`;
    const authUserId = await ensureAuthUser({
      email,
      password: SISWA_PASSWORD,
      role: "SISWA",
      fullName: student.name,
    });

    await prisma.user.upsert({
      where: { id: authUserId },
      create: { id: authUserId, email, name: student.name, role: "SISWA" },
      update: { email, name: student.name, role: "SISWA" },
    });

    const verification =
      verificationByNisn.get(student.nisn) === "verified"
        ? VerificationStatus.VERIFIED
        : VerificationStatus.PENDING;

    const dbStudent = await prisma.student.upsert({
      where: { nisn: student.nisn },
      create: {
        nisn: student.nisn,
        name: student.name,
        classGroup: student.classGroup,
        major: student.major,
        roleTitle: student.role,
        quote: student.quote,
        imageUrl: student.image,
        instagramUrl: student.instagramUrl ?? null,
        portfolioUrl: student.portfolioUrl ?? null,
        email: student.id === 1 ? DEMO_PROFILE.email : null,
        location: student.id === 1 ? DEMO_PROFILE.location : null,
        verification,
        authUserId,
      },
      update: {
        name: student.name,
        classGroup: student.classGroup,
        major: student.major,
        roleTitle: student.role,
        quote: student.quote,
        imageUrl: student.image,
        instagramUrl: student.instagramUrl ?? null,
        portfolioUrl: student.portfolioUrl ?? null,
        email: student.id === 1 ? DEMO_PROFILE.email : null,
        location: student.id === 1 ? DEMO_PROFILE.location : null,
        verification,
        authUserId,
      },
    });
    studentIdByNumericId.set(student.id, dbStudent.id);

    const existingPrivacy = await prisma.privacySettings.findUnique({
      where: { studentId: dbStudent.id },
    });
    if (!existingPrivacy) {
      await prisma.privacySettings.create({
        data: {
          studentId: dbStudent.id,
          publicProfile: true,
          signatures: true,
          downloads: false,
          notifications: true,
        },
      });
    }
  }

  // --- Album (slug lama dipertahankan supaya URL tidak berubah) ----------
  const adminAlbumBySlug = new Map(
    seedData.adminAlbums.map((album) => [album.id, album]),
  );

  for (const album of ALBUMS) {
    const adminAlbum = adminAlbumBySlug.get(album.id);
    const status =
      adminAlbum?.status === "published"
        ? AlbumStatus.PUBLISHED
        : AlbumStatus.DRAFT;
    const featured = adminAlbum?.featured ?? album.featured ?? false;

    const dbAlbum = await prisma.album.upsert({
      where: { slug: album.id },
      create: {
        slug: album.id,
        title: album.title,
        jp: album.jp,
        category: album.category,
        date: new Date(`${album.dateISO}T00:00:00.000Z`),
        location: album.location,
        description: album.description,
        coverUrl: album.cover,
        status,
        featured,
      },
      update: {
        title: album.title,
        jp: album.jp,
        category: album.category,
        date: new Date(`${album.dateISO}T00:00:00.000Z`),
        location: album.location,
        description: album.description,
        coverUrl: album.cover,
        status,
        featured,
      },
    });

    await prisma.albumPhoto.deleteMany({ where: { albumId: dbAlbum.id } });
    await prisma.albumPhoto.createMany({
      data: album.photos.map((photo, index) => ({
        albumId: dbAlbum.id,
        url: photo.src,
        caption: photo.caption,
        sortOrder: index,
        isGallery: GALLERY_PHOTOS.some(
          (gallery) =>
            gallery.albumId === album.id && gallery.src === photo.src,
        ),
      })),
    });

    await prisma.albumContributor.deleteMany({
      where: { albumId: dbAlbum.id },
    });
    const contributorIds = album.contributorIds
      .map((numericId) => studentIdByNumericId.get(numericId))
      .filter((studentId): studentId is string => Boolean(studentId));
    if (contributorIds.length > 0) {
      await prisma.albumContributor.createMany({
        data: contributorIds.map((studentId) => ({
          albumId: dbAlbum.id,
          studentId,
        })),
        skipDuplicates: true,
      });
    }
  }

  // --- Tanda tangan awal ----------------------------------------------------
  if ((await prisma.signature.count()) === 0) {
    await prisma.signature.createMany({
      data: SIGNATURES.map((entry) => ({
        name: entry.name,
        classGroup: entry.classGroup,
        message: entry.message,
        targetStudentId: entry.toStudentId
          ? (studentIdByNumericId.get(entry.toStudentId) ?? null)
          : null,
        createdAt: parseMonthYearLabel(entry.dateLabel),
      })),
    });
  }

  // --- Berkas awal milik siswa demo pertama --------------------------------
  const demoOwnerId = studentIdByNumericId.get(STUDENTS_DATA[0].id);
  if (demoOwnerId) {
    const existingFiles = await prisma.managedFile.findFirst({
      where: { ownerStudentId: demoOwnerId },
    });
    if (!existingFiles) {
      const seedFiles = INITIAL_FILES.filter((file) => Boolean(file.src));
      await prisma.managedFile.createMany({
        data: seedFiles.map((file) => ({
          ownerStudentId: demoOwnerId,
          name: file.name,
          category: file.category,
          kind: file.kind,
          sizeBytes: file.sizeBytes,
          url: file.src as string,
          storageKey: null,
          createdAt: parseShortIndonesianDate(file.date),
        })),
      });
    }
  }

  // --- Audit log awal --------------------------------------------------------
  if ((await prisma.auditLog.count()) === 0) {
    const now = Date.now();
    await prisma.auditLog.createMany({
      data: INITIAL_ACTIVITIES.map((activity, index) => ({
        kind: activity.kind,
        title: activity.title,
        detail: activity.detail,
        actorUserId: adminAuthId,
        createdAt: new Date(now - (index + 1) * 47 * 60_000),
      })),
    });
  }

  // --- Pengaturan aplikasi ---------------------------------------------------
  const settings: Record<string, string> = {
    academic_year: "2023–2027",
    media_quota_mb: String(MEDIA_STORAGE.quotaMb),
    media_photo_mb: String(MEDIA_STORAGE.photoMb),
    media_cover_mb: String(MEDIA_STORAGE.coverMb),
    media_document_mb: String(MEDIA_STORAGE.documentMb),
    site_timeline: JSON.stringify([
      { year: "2023", title: "Awal Perjalanan", text: "Langkah pertama sebagai mahasiswa Teknik Informatika Universitas Indraprasta PGRI. Makrab di Villa Puncak, Bogor membuka empat tahun kebersamaan Kelas R71." },
      { year: "2024", title: "Tumbuh Bersama", text: "Makrab sekaligus touring ke Cisarua, Bogor, dan momen foto bersama Ibu Dosen yang mempererat ikatan sekelas." },
      { year: "2025", title: "Musim Kenangan", text: "Makrab dan bakar-bakar di Cibubur, plus catatan manis: kelompok kami menjadi juara lomba membuat video promosi oleh Tim Fatorika." },
      { year: "2026", title: "Menuju Garis Akhir", text: "Fokus pada tugas akhir dan persiapan sidang, bab yang sedang ditulis bersama." },
      { year: "2027", title: "Bunga Mekar (Segera Hadir)", text: "Wisuda dan penutup perjalanan empat tahun Kelas R71. Halaman ini akan dilengkapi setelah momennya tiba." },
    ]),
    site_album_categories: JSON.stringify([
      "Wisuda", "Perjalanan", "Olahraga", "Seni", "Akademik", "Sosial",
    ]),
    site_contact_email: "panitia@nexorika.sch.id",
    site_default_cover: "/images/japanese-school.png",
  };
  for (const [key, value] of Object.entries(settings)) {
    await prisma.appSetting.upsert({
      where: { key },
      create: { key, value },
      update: { value },
    });
  }

  // --- Kode undangan demo (disimpan ter-hash) --------------------------------
  const inviteCodeHash = createHash("sha256")
    .update(DEMO_INVITE_CODE)
    .digest("hex");
  const existingInvite = await prisma.inviteCode.findUnique({
    where: { codeHash: inviteCodeHash },
  });
  if (!existingInvite) {
    await prisma.inviteCode.create({ data: { codeHash: inviteCodeHash } });
  }

  const counts = {
    users: await prisma.user.count(),
    students: await prisma.student.count(),
    albums: await prisma.album.count(),
    albumPhotos: await prisma.albumPhoto.count(),
    signatures: await prisma.signature.count(),
    managedFiles: await prisma.managedFile.count(),
    auditLogs: await prisma.auditLog.count(),
    inviteCodes: await prisma.inviteCode.count(),
    appSettings: await prisma.appSetting.count(),
  };
  console.log("SEED_SELESAI " + JSON.stringify(counts));
}

main()
  .catch((error) => {
    const message =
      error instanceof Error ? error.message : "Seed gagal tanpa pesan";
    const sanitized = message.replace(/postgres(ql)?:\/\/\S+/g, "[REDACTED_URL]");
    console.error("SEED_GAGAL " + sanitized.split("\n")[0]);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
