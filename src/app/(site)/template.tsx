"use client";

import { motion } from "framer-motion";
import { EASE } from "@/lib/site";

/** Route transition: a woven curtain (three brand-coloured bands) sweeps away as the new page fades up. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[150] flex flex-col motion-reduce:hidden">
        {["bg-sky", "bg-green", "bg-ink-2"].map((c, i) => (
          <motion.div
            key={c}
            className={`${c} flex-1 origin-top`}
            initial={{ scaleY: 1 }}
            animate={{ scaleY: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: i * 0.06 }}
            style={{ transformOrigin: i % 2 ? "bottom" : "top" }}
          />
        ))}
      </div>
      {children}
    </>
  );
}
