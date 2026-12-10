import Link from "next/link";
import type { SiteTheme } from "./SiteHeader";

type SiteFooterProps = {
  theme?: SiteTheme;
};

const THEMES: Record<
  SiteTheme,
  { bar: string; dot: string; link: string; divider: string }
> = {
  night: {
    bar: "border-white/10 bg-[#1a1020]/40 text-white/50",
    dot: "bg-pink-300",
    link: "hover:text-pink-200",
    divider: "",
  },
  maroon: {
    bar: "border-white/10 bg-[#170d16]/50 text-white/50",
    dot: "bg-rose-300",
    link: "hover:text-rose-200",
    divider: "",
  },
  paper: {
    bar: "border-[#e8d8c8] bg-[#f6ebdd]/70 text-[#9d867d]",
    dot: "bg-[#c84a5b]",
    link: "hover:text-[#b04350]",
    divider: "",
  },
};

const LINKS = [
  { label: "Kebijakan Privasi", href: "/privasi" },
  { label: "Bantuan", href: "/bantuan" },
];

export default function SiteFooter({ theme = "night" }: SiteFooterProps) {
  const tone = THEMES[theme];

  return (
    <footer
      className={`relative mt-auto flex flex-col items-center justify-between gap-3 border-t px-6 py-5 text-[10px] tracking-wider backdrop-blur-md sm:flex-row sm:px-10 lg:px-16 ${tone.bar}`}
    >
      <div className="flex items-center gap-2">
        <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
        <span>© 2026 NEXORIKA YEARBOOK</span>
        <span className="hidden font-jp sm:inline">— 桜の記憶</span>
      </div>

      <div className="flex flex-wrap justify-center gap-5">
        {LINKS.map((link) => (
          <Link
            key={link.label}
            href={link.href}
            className={`transition ${tone.link}`}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </footer>
  );
}
