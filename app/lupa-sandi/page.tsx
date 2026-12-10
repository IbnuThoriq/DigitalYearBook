import type { Metadata } from "next";
import PageBackground from "@/components/PageBackground";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import LupaSandiForm from "./LupaSandiForm";

export const metadata: Metadata = {
  title: "Lupa Kata Sandi | Nexorika Yearbook",
  description:
    "Pulihkan akses Nexorika Digital Yearbook — masukkan NPM atau email untuk menyiapkan tautan membuat kata sandi baru.",
};

export default function LupaSandiPage() {
  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#fdf6ec] font-body-md text-[#4a3732] antialiased">
      <PageBackground variant="washi" petals={false} />

      <div className="relative z-10 flex min-h-screen w-full flex-col">
        <SiteHeader active="lupa-sandi" theme="paper" />

        <main className="flex flex-1 items-center justify-center px-5 pb-16 pt-32 sm:px-8">
          <div className="w-full max-w-md">
            <div className="mb-6 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#b5766a]">
                Album Kenangan • Pemulihan Akun
              </p>
            </div>
            <LupaSandiForm />
          </div>
        </main>

        <SiteFooter theme="paper" />
      </div>
    </div>
  );
}
