"use client";

import { animate, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";

type CountUpProps = {
  /** Nilai akhir, boleh berisi suffix seperti "%" atau pemisah ribuan. */
  value: string;
};

/**
 * Angka naik dari 0 ke nilai akhir sekali saat terlihat.
 * Nilai non-numerik ditampilkan apa adanya.
 */
export default function CountUp({ value }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [text, setText] = useState(value);

  useEffect(() => {
    if (!inView) return;

    const end = Number.parseInt(value.replace(/[^\d]/g, ""), 10);
    if (!Number.isFinite(end) || end === 0) return;

    const suffix = value.includes("%") ? "%" : "";
    const controls = animate(0, end, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setText(`${Math.round(latest).toLocaleString("id-ID")}${suffix}`);
      },
      onComplete: () => setText(value),
    });

    return () => controls.stop();
  }, [inView, value]);

  return <span ref={ref}>{text}</span>;
}
