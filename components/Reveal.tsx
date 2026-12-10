"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Jeda stagger dalam milidetik. */
  delay?: number;
  /** Ikut animasi layout saat posisi/grid berubah (mis. filter). */
  layout?: boolean;
};

/**
 * Scroll-reveal wrapper berbasis pegas (Motion): konten muncul
 * sekali saat masuk viewport. Reduced motion dihormati lewat
 * MotionConfig `reducedMotion="user"` di root layout.
 */
export default function Reveal({
  children,
  className,
  delay = 0,
  layout = false,
}: RevealProps) {
  return (
    <motion.div
      className={className}
      layout={layout || undefined}
      initial={{ opacity: 0, y: 24, filter: "blur(4px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.12, margin: "0px 0px -8% 0px" }}
      transition={{
        type: "spring",
        stiffness: 120,
        damping: 20,
        mass: 0.9,
        delay: delay / 1000,
      }}
    >
      {children}
    </motion.div>
  );
}
