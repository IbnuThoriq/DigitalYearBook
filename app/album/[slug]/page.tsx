import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageBackground from "@/components/PageBackground";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import {
  getAlbumBySlug,
  getAlbumNeighbors,
  getPublishedAlbums,
  getRelatedAlbums,
} from "@/lib/queries";
import AlbumDetail from "./AlbumDetail";

export async function generateStaticParams() {
  const albums = await getPublishedAlbums();
  return albums.map((album) => ({ slug: album.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const album = await getAlbumBySlug(slug);

  if (!album) {
    return {
      title: "Album Tidak Ditemukan | Nexorika Yearbook",
      description:
        "Album kegiatan yang kamu cari tidak ditemukan dalam arsip Nexorika Digital Yearbook.",
    };
  }

  return {
    title: `${album.title} | Nexorika Yearbook`,
    description: album.description,
    openGraph: {
      title: `${album.title} | Nexorika Yearbook`,
      description: album.description,
      images: [{ url: album.cover, alt: album.title }],
    },
  };
}

export default async function AlbumDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const album = await getAlbumBySlug(slug);

  if (!album) {
    notFound();
  }

  const [related, neighbors] = await Promise.all([
    getRelatedAlbums(album.id, album.category),
    getAlbumNeighbors(album.dateISO),
  ]);

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#fdf6ec] font-body-md text-[#4a3732] antialiased">
      <PageBackground variant="washi" />

      <div className="relative z-10 flex min-h-screen w-full flex-col">
        <SiteHeader active="album" theme="paper" />

        <main className="flex-1 pt-20">
          <AlbumDetail
            album={album}
            related={related}
            newer={neighbors.newer}
            older={neighbors.older}
          />
        </main>

        <SiteFooter theme="paper" />
      </div>
    </div>
  );
}
