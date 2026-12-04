"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE } from "@/lib/site";

/** Intro: the tibeb diamond weaves itself, the crest appears, curtain lifts. ~1.5s, once per session. */
export function Loader() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("stfc-intro") === "1";
      sessionStorage.setItem("stfc-intro", "1");
    } catch {}
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setShow(true);
    const t = setTimeout(() => setShow(false), 1500);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="loader"
          aria-hidden
          className="fixed inset-0 z-[300] grid place-items-center bg-ink"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          transition={{ duration: 0.8, ease: EASE }}
        >
          <div className="relative flex flex-col items-center gap-6">
            <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
              {[
                { d: "M60 6 L114 60 L60 114 L6 60 Z", c: "#1CB6DE" },
                { d: "M60 26 L94 60 L60 94 L26 60 Z", c: "#86C23A" },
                { d: "M60 44 L76 60 L60 76 L44 60 Z", c: "#FCEE2E" },
              ].map((p, i) => (
                <motion.path
                  key={i}
                  d={p.d}
                  stroke={p.c}
                  strokeWidth="5"
                  strokeLinejoin="miter"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.75, delay: i * 0.15, ease: EASE }}
                />
              ))}
            </svg>
            <motion.p
              className="display text-2xl tracking-[0.3em] text-chalk"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.55, ease: EASE }}
            >
              Shiromeda Tibeb FC
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
