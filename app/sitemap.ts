import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const [albums, students] = await Promise.all([
    prisma.album.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true },
      orderBy: { date: "desc" },
    }),
    prisma.student.findMany({
      where: {
        verification: "VERIFIED",
        OR: [
          { privacy: { is: null } },
          { privacy: { is: { publicProfile: true } } },
        ],
      },
      select: { nisn: true },
      orderBy: { nisn: "asc" },
    }),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/beranda`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/profil`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/album`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/tanda-tangan`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/bantuan`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/privasi`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const albumRoutes: MetadataRoute.Sitemap = albums.map((album) => ({
    url: `${SITE_URL}/album/${album.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const profileRoutes: MetadataRoute.Sitemap = students.map((student) => ({
    url: `${SITE_URL}/profil/${student.nisn}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...albumRoutes, ...profileRoutes];
}
