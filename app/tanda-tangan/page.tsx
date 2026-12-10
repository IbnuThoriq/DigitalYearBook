import type { Metadata } from "next";
import PageBackground from "@/components/PageBackground";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { getSignatures, getStudents } from "@/lib/queries";
import SignatureWall from "./SignatureWall";

export const metadata: Metadata = {
  title: "Tanda Tangan & Pesan Digital | Nexorika Yearbook",
  description:
    "Tandatangani halaman kenangan Kelas R71 — tulis pesan hangat untuk kawan sekelas dan temukan tanda tangan digital di tembok kenangan Nexorika.",
};

export default async function TandaTanganPage() {
  const [initialEntries, students] = await Promise.all([
    getSignatures(),
    getStudents(),
  ]);

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#fdf6ec] font-body-md text-[#4a3732] antialiased">
      <PageBackground variant="washi" />

      <div className="relative z-10 flex min-h-screen w-full flex-col">
        <SiteHeader active="tanda-tangan" theme="paper" />

        <main className="flex-1 pt-20">
          <section className="relative overflow-hidden">
            <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#f4d9c4]/50 blur-[100px]" />
            <div className="pointer-events-none absolute -right-20 top-32 h-80 w-80 rounded-full bg-[#eec9d4]/45 blur-[110px]" />

            <div className="relative z-10 mx-auto w-full max-w-[1360px] px-5 pb-12 pt-12 sm:px-8 lg:px-12 lg:pt-16">
              <div className="mb-6 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#e8c4c0] bg-white/75 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#b04350] shadow-sm backdrop-blur-md">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#c84a5b]" />
                  Digital Signature • Kelas R71
                </span>
                <span className="h-px w-8 bg-[#d9bda9]" />
                <span className="font-jp text-xs tracking-widest text-[#b5766a]">
                  令和七年度
                </span>
              </div>

              <h1 className="text-balance text-3xl font-bold leading-[1.08] tracking-tight text-[#4a3732] sm:text-5xl lg:text-6xl">
                Tanda Tangan &amp;{" "}
                <span className="font-serif italic text-[#c25b80]">
                  Pesan Digital.
                </span>
              </h1>

              <div className="mt-5 flex items-center gap-4">
                <div className="animate-line h-px w-12 bg-[#c84a5b]/70" />
                <p className="text-xs font-medium tracking-[0.22em] text-[#b06a6e] sm:text-sm">
                  署名 — JANGAN BIARKAN KENANGANMU KOSONG
                </p>
              </div>

              <p className="mt-5 max-w-xl text-sm leading-8 text-[#7b646e] sm:text-base">
                Setiap halaman buku tahunan menunggu jejak pemiliknya. Isi
                formulir di samping untuk meninggalkan tanda tangan dan pesan
                hangat — tanda tanganmu langsung tampil di tembok kenangan.
              </p>
            </div>
          </section>

          <SignatureWall initialEntries={initialEntries} students={students} />
        </main>

        <SiteFooter theme="paper" />
      </div>
    </div>
  );
}
