"use server";

import { updateTag } from "next/cache";
import { requireAdmin, requireStudent } from "./auth";
import type {
  ActionResult,
  AlbumInput,
  FileInput,
  PrivacyInput,
  ProfileInput,
  StudentInput,
} from "./action-types";
import { prisma } from "./db";
import { createAdminClient } from "./supabase/admin";
import {
  removeStorageKeys,
  removeStorageUrls,
} from "./storage-cleanup";
import type { SignatureEntryView } from "./yearbook";
import { SIGNATURE_MAX_LENGTH, SIGNATURE_MIN_LENGTH } from "./yearbook";

function message(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function clampPercent(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)));
}

async function cleanupUnusedStudentImages(
  urls: Array<string | null | undefined>,
) {
  const clean: string[] = [];
  for (const url of [...new Set(urls.filter(Boolean))] as string[]) {
    const used = await prisma.student.count({
      where: { OR: [{ imageUrl: url }, { coverUrl: url }] },
    });
    if (used === 0) clean.push(url);
  }
  await removeStorageUrls(clean);
}

async function cleanupUnusedAlbumImages(
  urls: Array<string | null | undefined>,
) {
  const clean: string[] = [];
  for (const url of [...new Set(urls.filter(Boolean))] as string[]) {
    const [covers, photos] = await Promise.all([
      prisma.album.count({ where: { coverUrl: url } }),
      prisma.albumPhoto.count({ where: { url } }),
    ]);
    if (covers + photos === 0) clean.push(url);
  }
  await removeStorageUrls(clean);
}

function toInstagramUrl(handle: string) {
  const clean = handle.trim().replace(/^@/, "");
  return clean ? `https://www.instagram.com/${clean}` : null;
}

export async function submitSignatureAction(input: {
  name: string;
  classGroup: string;
  message: string;
  toStudentId?: string;
}): Promise<ActionResult<SignatureEntryView>> {
  const name = input.name.trim();
  const classGroup = input.classGroup.trim();
  const text = input.message.trim();

  if (name.length < 3) return { ok: false, error: "Nama minimal 3 karakter." };
  if (classGroup.length < 2) return { ok: false, error: "Kelas wajib diisi." };
  if (
    text.length < SIGNATURE_MIN_LENGTH ||
    text.length > SIGNATURE_MAX_LENGTH
  ) {
    return {
      ok: false,
      error: `Pesan harus ${SIGNATURE_MIN_LENGTH}–${SIGNATURE_MAX_LENGTH} karakter.`,
    };
  }

  try {
    const target = input.toStudentId
      ? await prisma.student.findFirst({
          where: {
            id: input.toStudentId,
            verification: "VERIFIED",
            OR: [
              { privacy: { is: null } },
              { privacy: { is: { publicProfile: true } } },
            ],
          },
          select: { id: true, nisn: true, name: true },
        })
      : null;

    const created = await prisma.signature.create({
      data: {
        name,
        classGroup,
        message: text,
        targetStudentId: target?.id ?? null,
      },
    });

    updateTag("signatures");
    return {
      ok: true,
      data: {
        id: created.id,
        name,
        classGroup,
        message: text,
        toStudentId: target?.id,
        toName: target?.name,
        targetNisn: target?.nisn,
        dateLabel: new Intl.DateTimeFormat("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(created.createdAt),
      },
    };
  } catch (error) {
    return { ok: false, error: message(error, "Gagal menyimpan tanda tangan.") };
  }
}

export async function createStudentAction(
  input: StudentInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const created = await prisma.student.create({
      data: {
        nisn: input.nisn.trim(),
        name: input.name.trim(),
        classGroup: input.classGroup.trim(),
        major: input.major.trim(),
        roleTitle: input.role.trim(),
        quote: input.quote.trim(),
        imageUrl: input.image,
        instagramUrl: input.instagramUrl || null,
        portfolioUrl: input.portfolioUrl || null,
        verification:
          input.verification === "verified" ? "VERIFIED" : "PENDING",
      },
    });
    updateTag("students");
    return { ok: true, data: { id: created.id } };
  } catch (error) {
    return { ok: false, error: message(error, "Gagal menambah siswa.") };
  }
}

export async function updateStudentAction(
  id: string,
  input: StudentInput,
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const existing = await prisma.student.findUnique({
      where: { id },
      select: { nisn: true, imageUrl: true },
    });
    const newNisn = input.nisn.trim();
    await prisma.student.update({
      where: { id },
      data: {
        name: input.name.trim(),
        nisn: newNisn,
        classGroup: input.classGroup.trim(),
        major: input.major.trim(),
        roleTitle: input.role.trim(),
        quote: input.quote.trim(),
        imageUrl: input.image,
        instagramUrl: input.instagramUrl || null,
        portfolioUrl: input.portfolioUrl || null,
        verification:
          input.verification === "verified" ? "VERIFIED" : "PENDING",
      },
    });
    updateTag("students");
    updateTag(`student-${newNisn}`);
    if (existing && existing.nisn !== newNisn) {
      updateTag(`student-${existing.nisn}`);
    }
    updateTag("albums");
    updateTag("signatures");
    if (existing?.imageUrl && existing.imageUrl !== input.image) {
      await cleanupUnusedStudentImages([existing.imageUrl]);
    }
    return { ok: true };
  } catch (error) {
    return { ok: false, error: message(error, "Gagal memperbarui siswa.") };
  }
}

export async function setStudentVerificationAction(
  id: string,
  verified: boolean,
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const existing = await prisma.student.findUnique({
      where: { id },
      select: { nisn: true },
    });
    await prisma.student.update({
      where: { id },
      data: { verification: verified ? "VERIFIED" : "PENDING" },
    });
    updateTag("students");
    if (existing) {
      updateTag(`student-${existing.nisn}`);
    }
    updateTag("albums");
    updateTag("signatures");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: message(error, "Gagal mengubah verifikasi.") };
  }
}

export async function deleteStudentAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const existing = await prisma.student.findUnique({
      where: { id },
      select: { nisn: true, imageUrl: true, coverUrl: true },
    });
    await prisma.student.delete({ where: { id } });
    updateTag("students");
    if (existing) {
      updateTag(`student-${existing.nisn}`);
    }
    updateTag("albums");
    updateTag("signatures");
    await cleanupUnusedStudentImages([
      existing?.imageUrl,
      existing?.coverUrl,
    ]);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: message(error, "Gagal menghapus siswa.") };
  }
}

async function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "album";
}

export async function createAlbumAction(
  input: AlbumInput,
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const baseSlug = await slugify(input.title);
    let slug = baseSlug;
    for (let suffix = 2; await prisma.album.findUnique({ where: { slug } }); suffix++) {
      slug = `${baseSlug}-${suffix}`;
    }
    await prisma.$transaction(async (tx) => {
      const album = await tx.album.create({
        data: {
          slug,
          title: input.title.trim(),
          jp: "",
          category: input.category,
          date: new Date(`${input.dateISO}T00:00:00.000Z`),
          location: input.location.trim(),
          description: input.description.trim(),
          coverUrl: input.cover,
          status: input.status === "published" ? "PUBLISHED" : "DRAFT",
          featured: input.featured,
        },
      });
      if (input.photos.length > 0) {
        await tx.albumPhoto.createMany({
          data: input.photos.map((photo, index) => ({
            albumId: album.id,
            url: photo.url,
            caption: photo.caption,
            sortOrder: index,
          })),
        });
      }
      if (input.contributorIds.length > 0) {
        const validStudents = await tx.student.findMany({
          where: { id: { in: [...new Set(input.contributorIds)] } },
          select: { id: true },
        });
        if (validStudents.length > 0) {
          await tx.albumContributor.createMany({
            data: validStudents.map((student) => ({
              albumId: album.id,
              studentId: student.id,
            })),
            skipDuplicates: true,
          });
        }
      }
    });
    updateTag("albums");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: message(error, "Gagal membuat album.") };
  }
}

export async function updateAlbumAction(
  slug: string,
  input: AlbumInput,
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const existing = await prisma.album.findUnique({
      where: { slug },
      select: {
        coverUrl: true,
        photos: { select: { url: true } },
      },
    });
    await prisma.$transaction(async (tx) => {
      const album = await tx.album.update({
        where: { slug },
        data: {
          title: input.title.trim(),
          category: input.category,
          date: new Date(`${input.dateISO}T00:00:00.000Z`),
          location: input.location.trim(),
          description: input.description.trim(),
          coverUrl: input.cover,
          status: input.status === "published" ? "PUBLISHED" : "DRAFT",
          featured: input.featured,
        },
      });
      await tx.albumPhoto.deleteMany({ where: { albumId: album.id } });
      if (input.photos.length > 0) {
        await tx.albumPhoto.createMany({
          data: input.photos.map((photo, index) => ({
            albumId: album.id,
            url: photo.url,
            caption: photo.caption,
            sortOrder: index,
          })),
        });
      }
      await tx.albumContributor.deleteMany({
        where: { albumId: album.id },
      });
      if (input.contributorIds.length > 0) {
        const validStudents = await tx.student.findMany({
          where: { id: { in: [...new Set(input.contributorIds)] } },
          select: { id: true },
        });
        if (validStudents.length > 0) {
          await tx.albumContributor.createMany({
            data: validStudents.map((student) => ({
              albumId: album.id,
              studentId: student.id,
            })),
            skipDuplicates: true,
          });
        }
      }
    });
    updateTag("albums");
    updateTag(`album-${slug}`);
    const newUrls = new Set([
      input.cover,
      ...input.photos.map((photo) => photo.url),
    ]);
    const replaced = [
      existing?.coverUrl,
      ...(existing?.photos.map((photo) => photo.url) ?? []),
    ].filter((url): url is string => Boolean(url && !newUrls.has(url)));
    await cleanupUnusedAlbumImages(replaced);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: message(error, "Gagal memperbarui album.") };
  }
}

export async function setAlbumStatusAction(
  slug: string,
  published: boolean,
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.album.update({
      where: { slug },
      data: { status: published ? "PUBLISHED" : "DRAFT" },
    });
    updateTag("albums");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: message(error, "Gagal mengubah status album.") };
  }
}

export async function setAlbumFeaturedAction(
  slug: string,
  featured: boolean,
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.album.update({ where: { slug }, data: { featured } });
    updateTag("albums");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: message(error, "Gagal mengubah album unggulan.") };
  }
}

export async function deleteAlbumAction(slug: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const existing = await prisma.album.findUnique({
      where: { slug },
      select: {
        coverUrl: true,
        photos: { select: { url: true } },
      },
    });
    await prisma.album.delete({ where: { slug } });
    updateTag("albums");
    await cleanupUnusedAlbumImages([
      existing?.coverUrl,
      ...(existing?.photos.map((photo) => photo.url) ?? []),
    ]);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: message(error, "Gagal menghapus album.") };
  }
}

export async function saveProfileAction(
  input: ProfileInput,
): Promise<ActionResult> {
  try {
    const user = await requireStudent();
    const studentId = user.studentId;
    if (!studentId) return { ok: false, error: "Profil siswa tidak ditemukan." };

    const existing = await prisma.student.findUnique({
      where: { id: studentId },
      select: { imageUrl: true, coverUrl: true },
    });
    await prisma.student.update({
      where: { id: studentId },
      data: {
        name: input.name.trim(),
        classGroup: input.classGroup.trim(),
        major: input.major.trim(),
        roleTitle: input.role.trim(),
        quote: input.quote.trim(),
        imageUrl: input.avatar,
        coverUrl: input.cover.trim() || null,
        avatarPosY: clampPercent(input.avatarPosY),
        coverPosY: clampPercent(input.coverPosY),
        instagramUrl: toInstagramUrl(input.instagram),
        portfolioUrl: input.portfolio.trim() || null,
        email: input.email.trim() || null,
        location: input.location.trim() || null,
      },
    });
    const newEmail = input.email.trim() || user.email;
    if (newEmail !== user.email) {
      const admin = createAdminClient();
      const { error } = await admin.auth.admin.updateUserById(user.id, {
        email: newEmail,
      });
      if (error) {
        return { ok: false, error: "Gagal memperbarui email akun Auth." };
      }
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { name: input.name.trim(), email: newEmail },
    });
    updateTag("students");
    updateTag(`student-${input.nisn.trim()}`);
    updateTag("albums");
    updateTag("signatures");
    await cleanupUnusedStudentImages([
      existing?.imageUrl !== input.avatar ? existing?.imageUrl : null,
      existing?.coverUrl !== (input.cover.trim() || null)
        ? existing?.coverUrl
        : null,
    ]);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: message(error, "Gagal menyimpan profil.") };
  }
}

export async function savePrivacyAction(
  input: PrivacyInput,
): Promise<ActionResult> {
  try {
    const user = await requireStudent();
    if (!user.studentId) return { ok: false, error: "Profil siswa tidak ditemukan." };
    await prisma.privacySettings.upsert({
      where: { studentId: user.studentId },
      create: { studentId: user.studentId, ...input },
      update: input,
    });
    const student = await prisma.student.findUnique({
      where: { id: user.studentId },
      select: { nisn: true },
    });
    updateTag("students");
    if (student) {
      updateTag(`student-${student.nisn}`);
    }
    updateTag("albums");
    updateTag("signatures");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: message(error, "Gagal menyimpan privasi.") };
  }
}

export async function addManagedFileAction(
  input: FileInput,
): Promise<ActionResult> {
  try {
    const user = await requireStudent();
    if (!user.studentId) return { ok: false, error: "Profil siswa tidak ditemukan." };
    await prisma.managedFile.create({
      data: {
        ownerStudentId: user.studentId,
        name: input.name,
        category: input.category,
        kind: input.kind,
        sizeBytes: input.sizeBytes,
        url: input.url,
        storageKey: input.storageKey ?? null,
      },
    });
    return { ok: true };
  } catch (error) {
    await removeStorageKeys("kelola-files", [input.storageKey]);
    return { ok: false, error: message(error, "Gagal menyimpan berkas.") };
  }
}

export async function removeManagedFileAction(id: string): Promise<ActionResult> {
  try {
    const user = await requireStudent();
    if (!user.studentId) return { ok: false, error: "Profil siswa tidak ditemukan." };
    const file = await prisma.managedFile.findFirst({
      where: { id, ownerStudentId: user.studentId },
    });
    if (!file) return { ok: false, error: "Berkas tidak ditemukan." };
    await prisma.managedFile.delete({ where: { id } });
    await removeStorageKeys("kelola-files", [file.storageKey]);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: message(error, "Gagal menghapus berkas.") };
  }
}
