import type { Metadata } from "next";
import PageBackground from "@/components/PageBackground";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { getPublishedAlbums, getStudents } from "@/lib/queries";
import { getSiteConfig } from "@/lib/site-config";
import AlbumExplorer from "./AlbumExplorer";

export const metadata: Metadata = {
  title: "Album & Kegiatan | Nexorika Yearbook",
  description:
    "Arsip album dan kegiatan Kelas R71 — makrab, touring, foto bersama dosen, dan momen kebersamaan lainnya dalam satu galeri digital.",
};

export default async function AlbumPage() {
  const [albums, students, siteConfig] = await Promise.all([
    getPublishedAlbums(),
    getStudents(),
    getSiteConfig(),
  ]);

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#fdf6ec] font-body-md text-[#4a3732] antialiased">
      <PageBackground variant="washi" />

      <div className="relative z-10 flex min-h-screen w-full flex-col">
        <SiteHeader active="album" theme="paper" />

        <main className="flex-1 pt-20">
          <AlbumExplorer
            albums={albums}
            students={students}
            albumCategories={siteConfig.albumCategories}
          />
        </main>

        <SiteFooter theme="paper" />
      </div>
    </div>
  );
}
