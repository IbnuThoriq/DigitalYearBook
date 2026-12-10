import { Suspense } from "react";
import type { Metadata } from "next";
import { MotionConfig } from "motion/react";
import PageCurtain from "@/components/PageCurtain";
import ScrollProgress from "@/components/ScrollProgress";
import "./globals.css";
import "./curtain.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: "Nexorika Yearbook",
  description:
    "Kenangan Kelas R71 Teknik Informatika UNINDRA 2023–2027 — 桜の記憶",
  applicationName: "Nexorika Digital Yearbook",
  keywords: [
    "yearbook",
    "digital",
    "unindra",
    "teknik informatika",
    "sakura",
    "kelas r71",
  ],
  openGraph: {
    title: "Nexorika Digital Yearbook",
    description:
      "Kenangan Kelas R71 Teknik Informatika UNINDRA 2023–2027 — 桜の記憶",
    images: [{ url: "/images/sakura.png", alt: "Nexorika Digital Yearbook" }],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        {/* Font dipasang di Root Layout App Router, jadi berlaku global ke semua
            halaman. Aturan eslint ini ditujukan untuk Pages Router. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif:ital,wght@0,400;0,500;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Zen+Maru+Gothic:wght@400;500;700&family=Shippori+Mincho:wght@400;600&display=swap"
          rel="stylesheet"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <MotionConfig reducedMotion="user">
          <ScrollProgress />
          <Suspense fallback={children}>
            <PageCurtain>{children}</PageCurtain>
          </Suspense>
        </MotionConfig>
      </body>
    </html>
  );
}
