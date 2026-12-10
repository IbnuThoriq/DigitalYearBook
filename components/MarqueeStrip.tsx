"use client";

import { motion } from "motion/react";

type MarqueeStripProps = {
  items: string[];
  className?: string;
};

/**
 * Strip teks berjalan tanpa henti (loop mulus dua salinan).
 * Dengan reduced-motion dari MotionConfig, strip berhenti
 * dan tetap terbaca sebagai teks statis.
 */
export default function MarqueeStrip({ items, className = "" }: MarqueeStripProps) {
  const half = [...items, ...items, ...items];

  return (
    <div aria-hidden="true" className={`overflow-hidden ${className}`}>
      <motion.div
        className="flex w-max"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 38, repeat: Infinity, ease: "linear" }}
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center gap-10 pr-10">
            {half.map((item, index) => (
              <span
                key={`${item}-${index}`}
                className="flex items-center gap-10 whitespace-nowrap font-mincho text-sm tracking-[0.22em] text-[#b5766a]"
              >
                {item}
                <span className="text-[#c84a5b]">✿</span>
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
