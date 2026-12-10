import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Nexorika Digital Yearbook",
    short_name: "Nexorika",
    description:
      "Buku tahunan digital Kelas R71 Teknik Informatika UNINDRA 2023–2027 — katalog profil mahasiswa, album & kegiatan, dan tanda tangan digital.",
    start_url: "/beranda",
    display: "standalone",
    background_color: "#fdf6ec",
    theme_color: "#b04350",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
