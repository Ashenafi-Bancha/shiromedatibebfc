"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { EASE } from "@/lib/site";
import { useT } from "@/i18n/client";

type Photo = { src: string; alt: string };

/** Masonry photo wall with an accessible lightbox (Esc / arrows / focus return). */
export function MediaWall({ photos }: { photos: Photo[] }) {
  const t = useT();
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length)), [photos.length]);

  useEffect(() => {
    if (open === null) return;
    window.__lenis?.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.__lenis?.start();
    };
  }, [open, close, step]);

  return (
    <>
      <ul className="mt-8 columns-1 gap-3 sm:columns-2 md:columns-3 lg:columns-4">
        {photos.map((p, i) => (
          <li key={p.src + i} className="mb-3 break-inside-avoid">
            <button type="button" onClick={() => setOpen(i)} className="group relative block w-full overflow-hidden rounded-[var(--radius-card)]" data-cursor={t("View")} aria-label={t("Open photo: {alt}", { alt: p.alt })}>
              <Image src={p.src} alt={p.alt} width={800} height={800} sizes="(min-width:1024px) 25vw, 50vw" className="h-auto w-full transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-105" />
            </button>
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {open !== null && (
          <motion.div role="dialog" aria-modal="true" aria-label={t("Photo viewer")} className="fixed inset-0 z-[160] flex items-center justify-center bg-ink/95 p-4 backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} onClick={close}>
            <motion.div key={open} className="relative h-[80vh] w-full max-w-5xl" initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, ease: EASE }} onClick={(e) => e.stopPropagation()}>
              <Image src={photos[open].src} alt={photos[open].alt} fill sizes="90vw" className="object-contain" />
            </motion.div>
            <p className="absolute bottom-6 left-1/2 max-w-[80vw] -translate-x-1/2 text-center text-sm text-chalk/75">{photos[open].alt}</p>
            <button autoFocus type="button" onClick={close} className="absolute right-4 top-4 grid h-12 w-12 place-items-center rounded-full border border-white/20 text-chalk" aria-label={t("Close")}><X /></button>
            {photos.length > 1 && (
              <>
                <button type="button" onClick={(e) => { e.stopPropagation(); step(-1); }} className="absolute left-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/20 text-chalk" aria-label={t("Previous photo")}><ChevronLeft /></button>
                <button type="button" onClick={(e) => { e.stopPropagation(); step(1); }} className="absolute right-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/20 text-chalk" aria-label={t("Next photo")}><ChevronRight /></button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
