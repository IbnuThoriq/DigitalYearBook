import type { Metadata } from "next";
import PageBackground from "@/components/PageBackground";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { getStudents } from "@/lib/queries";
import ProfilExplorer from "./ProfilExplorer";

export const metadata: Metadata = {
  title: "Jelajahi Profil | Nexorika Yearbook",
  description:
    "Katalog profil Kelas R71 Teknik Informatika UNINDRA — temukan rekan sekelas, kutipan kelulusan, dan kenangan bersama dalam lembar abadi Nexorika Digital Yearbook.",
};

export default async function JelajahiProfilPage() {
  const students = await getStudents();

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#170d16] font-body-md text-white antialiased">
      <PageBackground variant="maroon" />

      <div className="relative z-10 flex min-h-screen w-full flex-col">
        <SiteHeader active="profil" theme="maroon" />

        <main className="flex-1 pt-20">
          <ProfilExplorer students={students} />
        </main>

        <SiteFooter theme="maroon" />
      </div>
    </div>
  );
}
