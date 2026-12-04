"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { SplitReveal } from "@/components/ui/motion";
import { ButtonLink } from "@/components/ui/Button";
import { useT } from "@/i18n/client";

export type Shot = { src: string; alt: string; w: number; h: number };

/** Drag-to-scroll photo strip that also drifts with page scroll. */
export function Highlights({ shots }: { shots: Shot[] }) {
  const t = useT();
  const ref = useRef<HTMLElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["4%", "-18%"]);

  // Pointer drag (mouse); touch uses native overflow scrolling.
  const drag = useRef<{ x: number; left: number } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    drag.current = { x: e.clientX, left: strip.current!.scrollLeft };
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    strip.current!.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
  };
  const onUp = () => (drag.current = null);

  return (
    <section ref={ref} aria-labelledby="hl-title" className="overflow-hidden bg-ink py-24 text-chalk sm:py-36">
      <Container className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <Eyebrow index="10" className="mb-6 text-chalk/70">
            {t("Highlights")}
          </Eyebrow>
          <SplitReveal as="h2" text={t("Moments in the weave")} className="display text-[length:var(--text-display-md)]" />
        </div>
        <ButtonLink href="/media" variant="outline" className="self-start text-chalk lg:self-auto" arrow>
          {t("Photos & video")}
        </ButtonLink>
      </Container>
      <motion.div style={{ x }} className="max-sm:!transform-none motion-reduce:!transform-none">
        <div
          ref={strip}
          data-cursor={t("Drag")}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerLeave={onUp}
          className="no-scrollbar flex select-none flex-col gap-4 px-4 sm:flex-row sm:overflow-x-auto sm:px-6 lg:px-10"
        >
          {shots.map((s, i) => (
            <figure key={s.src} className={`group relative shrink-0 overflow-hidden rounded-[var(--radius-card)] ${s.w > s.h ? "aspect-[4/3] w-full sm:aspect-auto sm:h-[46vh] sm:w-[48vw] lg:w-[36vw]" : "aspect-[4/5] w-full sm:aspect-auto sm:h-[46vh] sm:w-[32vw] lg:w-[22vw]"} ${i % 2 ? "sm:mt-10" : ""} ${i >= 4 ? "max-sm:hidden" : ""}`}>
              <Image src={s.src} alt={t(s.alt)} fill draggable={false} sizes="(min-width:1024px) 36vw, (min-width:640px) 48vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-out)] group-hover:scale-105" />
              <figcaption className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-ink/90 to-transparent p-4 text-sm text-chalk/85 transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-y-0">
                {t(s.alt)}
              </figcaption>
            </figure>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
