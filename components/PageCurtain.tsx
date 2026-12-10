"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

/* ------------------------------------------------------------------ */
/*  Route metadata — shown on the curtain while the page is covered.   */
/* ------------------------------------------------------------------ */

type PageMeta = {
  title: string;
  note: string;
};

const FALLBACK_META: PageMeta = {
  title: "Nexorika Yearbook",
  note: "桜の記憶 — Memories of Sakura",
};

const PAGE_META: Array<{ test: (path: string) => boolean; meta: PageMeta }> = [
  {
    test: (path) => path === "/",
    meta: { title: "Gerbang Kenangan", note: "Masuk ke buku tahunan digital" },
  },
  {
    test: (path) => path.startsWith("/beranda"),
    meta: { title: "Beranda", note: "Rumah kenangan Kelas R71" },
  },
  {
    test: (path) => /^\/profil\/.+/.test(path),
    meta: { title: "Profil Mahasiswa", note: "Lembar kenangan pribadi" },
  },
  {
    test: (path) => path.startsWith("/profil"),
    meta: { title: "Jelajahi Profil", note: "Mahasiswa Kelas R71 • 2023–2027" },
  },
  {
    test: (path) => /^\/album\/.+/.test(path),
    meta: { title: "Album Kegiatan", note: "Momen yang terarsip" },
  },
  {
    test: (path) => path.startsWith("/album"),
    meta: { title: "Album & Kegiatan", note: "24 album kenangan" },
  },
  {
    test: (path) => path.startsWith("/tanda-tangan"),
    meta: { title: "Dinding Tanda Tangan", note: "Tinggalkan pesan hangat" },
  },
  {
    test: (path) => path.startsWith("/kelola"),
    meta: { title: "Kelola Profil & File", note: "Rapikan jejak digitalmu" },
  },
  {
    test: (path) => path.startsWith("/admin"),
    meta: { title: "Panel Admin", note: "Kurasi buku tahunan" },
  },
  {
    test: (path) => path.startsWith("/registrasi"),
    meta: { title: "Registrasi Akun", note: "Bergabung dengan angkatan" },
  },
  {
    test: (path) => path.startsWith("/lupa-sandi"),
    meta: { title: "Lupa Kata Sandi", note: "Pulihkan akses akunmu" },
  },
  {
    test: (path) => path.startsWith("/bantuan"),
    meta: { title: "Pusat Bantuan", note: "Kami siap membantu" },
  },
  {
    test: (path) => path.startsWith("/privasi"),
    meta: { title: "Kebijakan Privasi", note: "Kenanganmu, terlindungi" },
  },
];

function resolveMeta(href: string): PageMeta {
  try {
    const path = new URL(href, "http://nexorika.local").pathname;
    return PAGE_META.find((entry) => entry.test(path))?.meta ?? FALLBACK_META;
  } catch {
    return FALLBACK_META;
  }
}

/* ------------------------------------------------------------------ */
/*  Timing                                                             */
/* ------------------------------------------------------------------ */

const PANEL_COUNT = 5;
const STAGGER_MS = 45;
const MAX_STAGGER = ((PANEL_COUNT - 1) / 2) * STAGGER_MS;
/* Keep in sync with the CSS transition durations in app/curtain.css. */
const CLOSE_TOTAL = 520 + MAX_STAGGER + 30;
const OPEN_TOTAL = 560 + MAX_STAGGER + 40;
/* Reduced motion uses a short fade veil instead of the shoji sweep.
   Keep in sync with the 220ms/200ms opacities in app/curtain.css. */
const REDUCED_CLOSE_TOTAL = 250;
const REDUCED_OPEN_TOTAL = 220;
const NAV_SAFETY_MS = 6000;

const PETALS = [
  { left: "7%", delay: "0s", duration: "8.5s", size: 11, drift: "70px", opacity: 0.7 },
  { left: "18%", delay: "2.1s", duration: "10s", size: 8, drift: "-55px", opacity: 0.5 },
  { left: "31%", delay: "4.4s", duration: "9s", size: 13, drift: "95px", opacity: 0.65 },
  { left: "46%", delay: "1.2s", duration: "11s", size: 7, drift: "-80px", opacity: 0.45 },
  { left: "58%", delay: "5.6s", duration: "8s", size: 12, drift: "60px", opacity: 0.7 },
  { left: "71%", delay: "3.3s", duration: "10.5s", size: 9, drift: "-95px", opacity: 0.5 },
  { left: "84%", delay: "6.8s", duration: "9.5s", size: 12, drift: "85px", opacity: 0.65 },
  { left: "93%", delay: "0.8s", duration: "11.5s", size: 8, drift: "-60px", opacity: 0.45 },
];

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/* ------------------------------------------------------------------ */
/*  Context — lets programmatic navigations run through the curtain.   */
/* ------------------------------------------------------------------ */

const CurtainNavContext = createContext<((href: string) => void) | null>(null);

/**
 * Curtain-aware navigation.
 *
 * Use this instead of `router.push(...)` so forms and buttons get the same
 * page transition as regular `<Link>` clicks.
 */
export function useCurtainNavigate() {
  const curtainNavigate = useContext(CurtainNavContext);
  const router = useRouter();

  return useCallback(
    (href: string) => {
      if (curtainNavigate) {
        curtainNavigate(href);
        return;
      }
      router.push(href);
    },
    [curtainNavigate, router],
  );
}

/* ------------------------------------------------------------------ */
/*  Overlay                                                            */
/* ------------------------------------------------------------------ */

type Phase = "idle" | "closing" | "closed" | "opening";

export default function PageCurtain({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [phase, setPhase] = useState<Phase>("idle");
  const [instant, setInstant] = useState(false);
  const [target, setTarget] = useState<PageMeta>(FALLBACK_META);
  const [showPetals, setShowPetals] = useState(false);

  const running = useRef(false);
  const timers = useRef<number[]>([]);
  const lastPath = useRef(pathname);

  const addTimer = useCallback((callback: () => void, delay: number) => {
    const id = window.setTimeout(callback, delay);
    timers.current.push(id);
    return id;
  }, []);

  const clearTimers = useCallback(() => {
    for (const id of timers.current) {
      window.clearTimeout(id);
    }
    timers.current = [];
  }, []);

  const openCurtain = useCallback((reduced = prefersReducedMotion()) => {
    setPhase("opening");
    addTimer(() => {
      setPhase("idle");
      setShowPetals(false);
      running.current = false;
    }, reduced ? REDUCED_OPEN_TOTAL : OPEN_TOTAL);
  }, [addTimer]);

  const navigate = useCallback(
    (href: string) => {
      if (running.current) {
        router.push(href);
        return;
      }

      const reduced = prefersReducedMotion();

      running.current = true;
      clearTimers();
      setTarget(resolveMeta(href));
      setInstant(false);
      setShowPetals(!reduced);
      setPhase("closing");

      addTimer(() => {
        router.push(href);

        /* If the destination never commits (offline, error), lift the
           curtain again instead of trapping the visitor behind it. */
        addTimer(() => {
          if (!running.current) {
            return;
          }
          clearTimers();
          openCurtain(reduced);
        }, NAV_SAFETY_MS);
      }, reduced ? REDUCED_CLOSE_TOTAL : CLOSE_TOTAL);
    },
    [addTimer, clearTimers, openCurtain, router],
  );

  /* React to route changes: lift the curtain after a real navigation, or
     play a quick reveal for programmatic/history navigations. */
  useEffect(() => {
    if (lastPath.current === pathname) {
      return;
    }
    lastPath.current = pathname;

    if (running.current) {
      clearTimers();
      openCurtain();
      return;
    }

    /* Back/forward or a navigation that bypassed this component: cover
       instantly, then sweep (or fade) the curtain away. Deferred a tick so
       this effect stays free of synchronous state updates. */
    addTimer(() => {
      const reduced = prefersReducedMotion();
      setTarget(resolveMeta(pathname));
      setShowPetals(!reduced);
      setInstant(true);
      setPhase("closed");

      addTimer(() => {
        setInstant(false);
        openCurtain(reduced);
      }, reduced ? REDUCED_CLOSE_TOTAL + 20 : 60);
    }, 0);
  }, [addTimer, clearTimers, openCurtain, pathname]);

  /* Intercept internal link clicks before Next.js handles them so the
     curtain can close *before* the new page paints. */
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const element = event.target as Element | null;
      const anchor = element?.closest?.("a[href]") as HTMLAnchorElement | null;

      if (!anchor) {
        return;
      }
      if (anchor.dataset.curtain === "off") {
        return;
      }
      if (anchor.target && anchor.target !== "_self") {
        return;
      }
      if (anchor.hasAttribute("download")) {
        return;
      }

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#")) {
        return;
      }

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (url.protocol !== "http:" && url.protocol !== "https:") {
        return;
      }
      if (url.origin !== window.location.origin) {
        return;
      }

      if (url.pathname === window.location.pathname) {
        /* Same page — let the browser/Next.js handle hash and query links. */
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      navigate(url.pathname + url.search + url.hash);
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [navigate]);

  useEffect(() => {
    return () => {
      clearTimers();
      running.current = false;
    };
  }, [clearTimers]);

  return (
    <CurtainNavContext.Provider value={navigate}>
      {children}

      <div
        aria-hidden="true"
        className="nx-curtain"
        data-instant={instant ? "true" : undefined}
        data-phase={phase}
      >
        <div className="nx-curtain__panels">
          {Array.from({ length: PANEL_COUNT }, (_, index) => {
            const distance = Math.abs(index - (PANEL_COUNT - 1) / 2);
            const delay = (MAX_STAGGER - distance * STAGGER_MS).toFixed(0);

            return (
              <span
                key={index}
                className="nx-curtain__panel"
                style={{ "--nx-delay": `${delay}ms` } as CSSProperties}
              />
            );
          })}
        </div>

        <div className="nx-curtain__texture" />
        <div className="nx-curtain__glow" />

        {showPetals ? (
          <div className="nx-curtain__petals">
            {PETALS.map((petal, index) => (
              <span
                key={index}
                className="nx-curtain__petal"
                style={
                  {
                    left: petal.left,
                    width: petal.size,
                    height: petal.size * 0.76,
                    opacity: petal.opacity,
                    animationDelay: petal.delay,
                    animationDuration: petal.duration,
                    "--nx-drift": petal.drift,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        ) : null}

        <div className="nx-curtain__meta">
          <div className="nx-curtain__brand">
            <span className="nx-curtain__seal">桜</span>
            <span className="nx-curtain__brand-text">
              <span className="nx-curtain__wordmark">NEXORIKA</span>
              <span className="nx-curtain__submark">DIGITAL YEARBOOK</span>
            </span>
          </div>

          <span className="nx-curtain__rule" />
          <p className="nx-curtain__label">{target.title}</p>
          <p className="nx-curtain__note">{target.note}</p>

          <span className="nx-curtain__loader">
            <span />
          </span>
        </div>
      </div>
    </CurtainNavContext.Provider>
  );
}
