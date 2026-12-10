import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import PageBackground from "@/components/PageBackground";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { requireStudent } from "@/lib/auth";
import { getKelolaInitialData } from "@/lib/queries";
import { logoutAction } from "../actions/auth";
import KelolaDashboard from "./KelolaDashboard";

export const metadata: Metadata = {
  title: "Kelola Profil & File | Nexorika Yearbook",
  description:
    "Perbarui profil Kelas R71, unggah dokumentasi kegiatan, dan atur privasi kenanganmu dalam satu ruang pribadi Nexorika Yearbook.",
};

function KelolaSkeleton() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 px-5 text-[#4a3732]">
      <span className="material-symbols-outlined animate-pulse text-4xl text-[#b04350]">
        local_florist
      </span>
      <span className="text-[10px] uppercase tracking-[0.25em] text-[#b5766a]">
        Memuat kelola profil
      </span>
    </div>
  );
}

async function KelolaContent() {
  // Supabase Auth membaca waktu token (Date.now()) saat memeriksa sesi.
  // Tunda ke request time agar tidak dianggap nilai tidak stabil saat prerender.
  await connection();
  const user = await requireStudent();
  const data = await getKelolaInitialData(user.studentId ?? undefined);

  if (!data) {
    notFound();
  }

  return (
    <KelolaDashboard
      initialProfile={data.profile}
      initialFiles={data.files}
      initialPrivacy={data.privacy}
      albumCount={data.albumCount}
      signatureCount={data.signatureCount}
      storageQuotaBytes={data.storageQuotaBytes}
    />
  );
}

export default function KelolaPage() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#fdf6ec] font-body-md text-[#4a3732] antialiased">
      <PageBackground variant="washi" />

      <div className="relative z-10 flex min-h-screen w-full flex-col">
        <SiteHeader
          active="file"
          theme="paper"
        />

        <div className="relative z-20 flex justify-end px-5 pt-4 sm:px-8 lg:px-12">
          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-full border border-[#e8c4c0] bg-white/80 px-4 py-2 text-xs font-semibold text-[#7b4d47] transition hover:bg-white"
            >
              Keluar
            </button>
          </form>
        </div>

        <main className="flex-1 pt-6">
          <Suspense fallback={<KelolaSkeleton />}>
            <KelolaContent />
          </Suspense>
        </main>

        <SiteFooter theme="paper" />
      </div>
    </div>
  );
}
