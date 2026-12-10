import { redirect } from "next/navigation";
import { prisma } from "./db";
import { createClient } from "./supabase/server";

export type SessionUser = {
  id: string;
  email: string;
  name: string | null;
  role: "SISWA" | "ADMIN";
  studentId: string | null;
};

/**
 * Identitas login boleh NPM (mahasiswa) atau email langsung (admin).
 * Mengembalikan email akun, atau null bila NPM tidak terdaftar/aktif.
 */
export async function resolveEmail(
  identity: string,
): Promise<string | null> {
  if (identity.includes("@")) return identity.toLowerCase();
  const student = await prisma.student.findUnique({
    where: { nisn: identity },
    select: { user: { select: { email: true } } },
  });
  return student?.user?.email ?? null;
}

/**
 * Sumber kebenaran peran ada di tabel `users` (bukan JWT), supaya perubahan
 * peran oleh panitia langsung berlaku dan tidak bisa dimanipulasi klien.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      student: { select: { id: true } },
    },
  });
  if (!dbUser) return null;

  return {
    id: dbUser.id,
    email: dbUser.email,
    name: dbUser.name,
    role: dbUser.role,
    studentId: dbUser.student?.id ?? null,
  };
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/?error=auth");
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/akses-ditolak?need=admin");
  return user;
}

export async function requireStudent(): Promise<SessionUser> {
  const user = await requireUser();
  if (!user.studentId) redirect("/akses-ditolak?need=siswa");
  return user;
}
