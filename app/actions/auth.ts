"use server";

import { createHash } from "node:crypto";
import { redirect } from "next/navigation";
import { resolveEmail } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type AuthState = {
  error?: string;
  success?: string;
};

// Login diproses Route Handler di app/auth/login/route.ts — cookie sesi
// Supabase harus menempel di respons redirect itu sendiri, bukan lewat
// Server Action + redirect() yang bisa kehilangan cookie saat sesi lama
// (mis. mahasiswa) tertimpa sesi baru (admin).

export async function logoutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function registerAction(
  _previous: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const name = String(formData.get("name") ?? "").trim();
  const nisn = String(formData.get("nisn") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const inviteCode = String(formData.get("inviteCode") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (name.length < 3) return { error: "Nama lengkap minimal 3 karakter." };
  if (!/^\d{10,}$/.test(nisn)) {
    return { error: "NPM harus berupa angka minimal 10 digit." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Alamat email belum valid." };
  }
  if (password.length < 8) {
    return { error: "Kata sandi minimal 8 karakter." };
  }

  // Kode undangan diverifikasi terhadap tabel invite_codes (ter-hash),
  // bukan konstanta di dalam kode.
  const codeHash = createHash("sha256")
    .update(inviteCode.toUpperCase())
    .digest("hex");
  const invite = await prisma.inviteCode.findUnique({ where: { codeHash } });
  if (
    !invite ||
    invite.usedAt ||
    (invite.expiresAt && invite.expiresAt.getTime() <= Date.now())
  ) {
    return { error: "Kode undangan tidak valid atau sudah terpakai." };
  }

  const student = await prisma.student.findUnique({
    where: { nisn },
    select: { id: true, user: { select: { id: true } } },
  });
  if (!student) {
    return { error: "NPM belum terdaftar dalam katalog Kelas R71." };
  }
  if (student.user) {
    return { error: "Akun untuk NPM ini sudah diaktifkan." };
  }

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: { role: "SISWA" },
    user_metadata: { full_name: name },
  });
  if (error || !data.user) {
    return { error: error?.message ?? "Gagal membuat akun, silakan coba lagi." };
  }

  await prisma.$transaction([
    prisma.user.upsert({
      where: { id: data.user.id },
      create: { id: data.user.id, email, name, role: "SISWA" },
      update: { email, name, role: "SISWA" },
    }),
    prisma.student.update({
      where: { id: student.id },
      data: { authUserId: data.user.id, email },
    }),
    prisma.inviteCode.update({
      where: { codeHash },
      data: { usedByUserId: data.user.id, usedAt: new Date() },
    }),
  ]);

  return { success: "Akun berhasil diaktifkan. Silakan masuk." };
}

export async function forgotPasswordAction(
  _previous: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const identity = String(formData.get("identity") ?? "").trim();
  if (identity.length < 3) {
    return { error: "Masukkan NPM atau alamat email kamu." };
  }

  const email = await resolveEmail(identity);
  // Balasan generik supaya tidak membocorkan akun yang terdaftar.
  if (!email) {
    return { success: "Bila akun terdaftar, tautan reset telah dikirim." };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/lupa-sandi`,
  });
  if (error) {
    return { error: "Gagal mengirim tautan reset. Coba lagi nanti." };
  }
  return { success: `Tautan reset dikirim ke ${email}.` };
}

export async function updatePasswordAction(
  _previous: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) {
    return { error: "Kata sandi baru minimal 8 karakter." };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return { error: "Gagal memperbarui kata sandi. Minta tautan baru." };
  }
  return { success: "Kata sandi berhasil diperbarui. Silakan masuk lagi." };
}
