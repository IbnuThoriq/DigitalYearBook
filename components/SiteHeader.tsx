"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { logoutAction } from "@/app/actions/auth";
import { createClient } from "@/lib/supabase/client";

export type SiteTheme = "night" | "maroon" | "paper";

type SiteHeaderProps = {
  active?:
    | "beranda"
    | "profil"
    | "album"
    | "tanda-tangan"
    | "bantuan"
    | "privasi"
    | "lupa-sandi"
    | "registrasi"
    | "file"
    | "admin";
  theme?: SiteTheme;
};

const NAV_ITEMS = [
  { key: "beranda", label: "Beranda", href: "/beranda" },
  { key: "profil", label: "Jelajahi & Cari Profil", href: "/profil" },
  {
    key: "album",
    label: "Album & Kegiatan",
    href: "/album",
  },
  { key: "file", label: "Kelola Profil & File", href: "/kelola" },
  { key: "admin", label: "Admin", href: "/admin", badge: "PRO" },
] as const;

const THEMES: Record<
  SiteTheme,
  {
    bar: string;
    logoBox: string;
    wordmark: string;
    submark: string;
    navIdle: string;
    navActive: string;
    chip: string;
    dot: string;
    ring: string;
    panel: string;
  }
> = {
  night: {
    bar: "border-white/10 bg-[#1a1020]/75 text-white",
    logoBox: "border-white/20 bg-white/10",
    wordmark: "text-white",
    submark: "text-pink-200/70",
    navIdle: "text-white/60 hover:bg-white/5 hover:text-white",
    navActive: "border-pink-200/30 bg-pink-100/10 text-pink-100",
    chip: "border-white/10 bg-white/5 text-white/55",
    dot: "bg-pink-300",
    ring: "ring-pink-300/40 ring-offset-[#1a1020]",
    panel: "border-white/10 bg-[#1a1020]/95",
  },
  maroon: {
    bar: "border-white/10 bg-[#1d0f16]/80 text-white",
    logoBox: "border-rose-200/20 bg-white/10",
    wordmark: "text-white",
    submark: "text-rose-200/70",
    navIdle: "text-white/60 hover:bg-white/5 hover:text-white",
    navActive: "border-rose-200/30 bg-rose-300/10 text-rose-100",
    chip: "border-white/10 bg-white/5 text-white/55",
    dot: "bg-rose-300",
    ring: "ring-rose-300/50 ring-offset-[#1d0f16]",
    panel: "border-white/10 bg-[#1d0f16]/96",
  },
  paper: {
    bar: "border-[#e8d8c8] bg-[#fdf6ec]/85 text-[#4a3732]",
    logoBox: "border-[#e8d3c3] bg-white/70",
    wordmark: "text-[#4a3732]",
    submark: "text-[#b5766a]",
    navIdle: "text-[#8a746c] hover:bg-[#f6e8dc] hover:text-[#a5424f]",
    navActive: "border-[#e8c4c0] bg-[#f9e5e2] text-[#b04350]",
    chip: "border-[#e8d8c8] bg-white/60 text-[#9d867d]",
    dot: "bg-[#c84a5b]",
    ring: "ring-[#c84a5b]/40 ring-offset-[#fdf6ec]",
    panel: "border-[#e8d8c8] bg-[#fdf6ec]/97",
  },
};

export default function SiteHeader({
  active = "beranda",
  theme = "night",
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const avatar = "/images/japanese-school.png";
  const tone = THEMES[theme];

  useEffect(() => {
    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
    } catch {
      return;
    }

    let active = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active) setLoggedIn(Boolean(data.session));
      })
      .catch(() => {});

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setLoggedIn(Boolean(session));
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-50 border-b backdrop-blur-xl ${tone.bar}`}
    >
      <div className="mx-auto flex h-20 w-full max-w-[1360px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <Link href="/beranda" className="flex shrink-0 items-center gap-3">
          <span className="relative block aspect-[720/529] h-10 shrink-0 sm:h-11">
            <Image
              src="/images/nexorika-emblem-mark.png"
              alt="Logo Nexorika"
              fill
              sizes="(min-width: 640px) 60px, 54px"
              className="object-contain drop-shadow-[0_1px_2px_rgba(120,40,60,0.28)]"
              priority
            />
          </span>
          <span className="leading-tight">
            <span
              className={`block text-sm font-semibold tracking-[0.18em] ${tone.wordmark}`}
            >
              NEXORIKA
            </span>
            <span
              className={`block text-[10px] tracking-[0.25em] ${tone.submark}`}
            >
              DIGITAL YEARBOOK
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = item.key === active;
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  isActive ? tone.navActive : `border-transparent ${tone.navIdle}`
                }`}
              >
                {item.label}
                {"badge" in item && item.badge ? (
                  <span className="rounded-full border border-pink-200/30 bg-pink-200/10 px-1.5 py-0.5 text-[9px] tracking-widest text-pink-200">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <div
            className={`hidden items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] tracking-[0.18em] sm:flex ${tone.chip}`}
          >
            <span className={`h-1.5 w-1.5 animate-pulse rounded-full ${tone.dot}`} />
            R71 • 2023–2027
          </div>

          {loggedIn ? (
            <form action={logoutAction} className="hidden sm:block">
              <button
                type="submit"
                className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] transition-opacity hover:opacity-75 ${tone.chip}`}
              >
                <span className="material-symbols-outlined text-sm">
                  logout
                </span>
                KELUAR
              </button>
            </form>
          ) : null}

          <div className={`relative rounded-full p-0.5 ring-2 ring-offset-2 ${tone.ring}`}>
            <Image
              alt="Foto profil"
              width={32}
              height={32}
              className="h-8 w-8 rounded-full object-cover"
              src={avatar}
            />
          </div>

          <button
            type="button"
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className={`flex h-9 w-9 items-center justify-center rounded-full border lg:hidden ${tone.chip}`}
          >
            <span className="material-symbols-outlined text-lg">
              {menuOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          className={`animate-rise border-t px-5 pb-5 pt-3 lg:hidden ${tone.panel}`}
        >
          <div className="mx-auto flex max-w-[1360px] flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = item.key === active;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
                    isActive ? tone.navActive : `border-transparent ${tone.navIdle}`
                  }`}
                >
                  {item.label}
                  {"badge" in item && item.badge ? (
                    <span className="rounded-full border border-pink-200/30 bg-pink-200/10 px-1.5 py-0.5 text-[9px] tracking-widest text-pink-200">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
            {loggedIn ? (
              <form action={logoutAction}>
                <button
                  type="submit"
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold ${tone.navIdle}`}
                >
                  Keluar
                  <span className="material-symbols-outlined text-lg">
                    logout
                  </span>
                </button>
              </form>
            ) : null}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
