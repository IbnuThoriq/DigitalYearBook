import type { Metadata } from "next";
import PageBackground from "@/components/PageBackground";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { getStudents, getTotalStudentCount } from "@/lib/queries";
import ProfilExplorer from "./ProfilExplorer";

export const metadata: Metadata = {
  title: "Jelajahi Profil | Nexorika Yearbook",
  description:
    "Katalog profil Kelas R71 Teknik Informatika UNINDRA — temukan rekan sekelas, kutipan kelulusan, dan kenangan bersama dalam lembar abadi Nexorika Digital Yearbook.",
};

export default async function JelajahiProfilPage() {
  const [students, totalAllStudents] = await Promise.all([
    getStudents(),
    getTotalStudentCount(),
  ]);
  const verifiedPercent = totalAllStudents
    ? Math.round((students.length / totalAllStudents) * 100)
    : 0;

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#170d16] font-body-md text-white antialiased">
      <PageBackground variant="maroon" />

      <div className="relative z-10 flex min-h-screen w-full flex-col">
        <SiteHeader active="profil" theme="maroon" />

        <main className="flex-1 pt-20">
          <ProfilExplorer
            students={students}
            verifiedPercent={verifiedPercent}
          />
        </main>

        <SiteFooter theme="maroon" />
      </div>
    </div>
  );
}
