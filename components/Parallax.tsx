"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import type { ReactNode } from "react";

type ParallaxProps = {
  children: ReactNode;
  className?: string;
  /** Jarak geser vertikal total (px) selama melewati viewport. */
  distance?: number;
};

/**
 * Geser vertikal mengikuti progress scroll terhadap elemen ini
 * sendiri, untuk kedalaman lembut pada foto hero/polaroid.
 */
export default function Parallax({
  children,
  className,
  distance = 24,
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-distance / 2, distance / 2]);

  return (
    <motion.div ref={ref} className={className} style={{ y }}>
      {children}
    </motion.div>
  );
}
