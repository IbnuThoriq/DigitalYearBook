"use client";

import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "nexorika-backsound-on";
const VOLUME = 0.4;

export default function BacksoundPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = VOLUME;

    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      stored = null;
    }
    if (stored !== "on") return;

    // Browser melarang bunyi sebelum ada interaksi; kalau ditolak,
    // tombol tetap mengundang klik pertama.
    audio
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  }, []);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        playing ? "off" : "on",
      );
    } catch {
      // Penyimpanan tidak tersedia; tombol tetap berfungsi sesi ini.
    }

    if (playing) {
      audio.pause();
      setPlaying(false);
      return;
    }

    try {
      await audio.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src="/music/backsound.mp3"
        loop
        preload="none"
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Matikan musik latar" : "Putar musik latar"}
        aria-pressed={playing}
        className="fixed bottom-5 right-5 z-[60] flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#e8d8c8] bg-[#fdf6ec]/85 text-[#b04350] shadow-[0_10px_30px_-10px_rgba(90,55,40,0.45)] backdrop-blur-md transition-opacity hover:opacity-80"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        <span
          className={`material-symbols-outlined text-xl ${playing ? "animate-pulse" : ""}`}
        >
          {playing ? "graphic_eq" : "music_note"}
        </span>
      </button>
    </>
  );
}
