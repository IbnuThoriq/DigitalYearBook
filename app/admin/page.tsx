import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import PageBackground from "@/components/PageBackground";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { requireAdmin } from "@/lib/auth";
import { getAdminInitialData } from "@/lib/queries";
import { getSiteConfig } from "@/lib/site-config";
import { logoutAction } from "../actions/auth";
import AdminDashboard from "./AdminDashboard";

export const metadata: Metadata = {
  title: "Admin Console | Nexorika Yearbook",
  description:
    "Ruang panitia Nexorika Yearbook — kelola data mahasiswa, verifikasi profil, album kegiatan, dan publikasi buku tahunan dalam satu dashboard.",
};

async function AdminContent() {
  // getAdminInitialData() menghitung waktu relatif (Date.now()) dan pemeriksaan
  // sesi Supabase juga membaca waktu token — keduanya harus di request time.
  await connection();
  await requireAdmin();
  const [data, siteConfig] = await Promise.all([
    getAdminInitialData(),
    getSiteConfig(),
  ]);

  return (
    <AdminDashboard
      initialStudents={data.students}
      initialAlbums={data.albums}
      activities={data.activities}
      mediaStorage={data.mediaStorage}
      adminProfile={data.adminProfile}
      albumCategories={siteConfig.albumCategories}
    />
  );
}

export default function AdminPage() {
  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#170d16] font-body-md text-white antialiased">
      <PageBackground variant="maroon" />

      <div className="relative z-10 flex min-h-screen w-full flex-col">
        <SiteHeader active="admin" theme="maroon" />

        <div className="relative z-20 flex justify-end px-5 pt-4 sm:px-8 lg:px-12">
          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-rose-100 backdrop-blur-md transition hover:bg-white/20"
            >
              Keluar
            </button>
          </form>
        </div>

        <main className="flex-1 pt-6">
          <Suspense
            fallback={
              <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 px-5 text-rose-100/70">
                <span className="material-symbols-outlined animate-pulse text-4xl text-pink-200">
                  admin_panel_settings
                </span>
                <span className="text-[10px] uppercase tracking-[0.25em] text-rose-200/50">
                  Memuat konsol admin
                </span>
              </div>
            }
          >
            <AdminContent />
          </Suspense>
        </main>

        <SiteFooter theme="maroon" />
      </div>
    </div>
  );
}
