import PageBackground from "@/components/PageBackground";

export default function PageLoading() {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#fdf6ec] font-body-md text-[#4a3732] antialiased">
      <PageBackground variant="washi" petals={false} />
      <div className="relative z-10 flex flex-col items-center gap-3" role="status">
        <span className="material-symbols-outlined animate-pulse text-4xl text-[#c84a5b]">
          local_florist
        </span>
        <span className="text-[10px] uppercase tracking-[0.25em] text-[#b5766a]">
          Memuat halaman
        </span>
      </div>
    </div>
  );
}
