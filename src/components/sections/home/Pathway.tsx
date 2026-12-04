"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { SplitReveal } from "@/components/ui/motion";
import { useT } from "@/i18n/client";

gsap.registerPlugin(ScrollTrigger);

type T = { slug: string; name: string; ageCategory: string; intro: string; photoUrl: string | null; isMainTeam: boolean };

/** Development pathway: pinned horizontal scroll on desktop, native swipe row on mobile. */
export function Pathway({ teams }: { teams: T[] }) {
  const t = useT();
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const el = track.current!;
      const distance = () => el.scrollWidth - window.innerWidth + 80;
      const tween = gsap.to(el, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: { trigger: section.current, start: "top top", end: () => `+=${distance()}`, scrub: 0.8, pin: true, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      gsap.utils.toArray<HTMLElement>("[data-pathway-img]").forEach((img) => {
        gsap.fromTo(img, { xPercent: -8 }, { xPercent: 8, ease: "none", scrollTrigger: { trigger: img, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={section} aria-labelledby="pathway-title" className="relative overflow-hidden bg-ink py-24 text-chalk lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-0">
      <Container className="mb-12 flex flex-col justify-between gap-6 lg:mb-10 lg:flex-row lg:items-end">
        <div>
          <Eyebrow index="02" className="mb-6 text-chalk/70">
            {t("The pathway")}
          </Eyebrow>
          <SplitReveal as="h2" text={t("From first touch to first team")} className="display max-w-[14ch] text-[length:var(--text-display-md)]" />
        </div>
        <p className="max-w-sm text-chalk/65">{t("Six categories, one thread. Players move up as they grow, guided by the same values from U7 to the Main Team.")}</p>
      </Container>
      <div ref={track} className="no-scrollbar flex flex-col gap-5 px-4 pb-4 sm:flex-row sm:snap-x sm:snap-mandatory sm:gap-4 sm:overflow-x-auto sm:px-6 lg:snap-none lg:gap-6 lg:overflow-visible lg:px-10" data-cursor={t("Drag")}>
        {teams.map((tm, i) => (
          <Link
            key={tm.slug}
            href={`/teams/${tm.slug}`}
            className={`group relative flex w-full shrink-0 snap-start flex-col overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-ink-2 sm:w-[46vw] lg:w-[30vw] ${tm.isMainTeam ? "lg:w-[42vw]" : ""}`}
          >
            <div className="relative aspect-[4/3] overflow-hidden lg:aspect-[16/11]">
              {tm.photoUrl && (
                <div data-pathway-img className="absolute inset-[-10%]">
                  <Image src={tm.photoUrl} alt={t("{team} squad", { team: t(tm.name) })} fill sizes="(min-width:1024px) 40vw, 85vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-out)] group-hover:scale-105" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-ink-2 via-ink-2/10 to-transparent" />
              <span className="absolute left-5 top-4 font-mono text-xs tracking-[0.2em] text-chalk/70">{String(i + 1).padStart(2, "0")} / {String(teams.length).padStart(2, "0")}</span>
            </div>
            <div className="relative flex flex-1 flex-col p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow text-sky">{t(tm.ageCategory)}</p>
                  <h3 className={`display mt-1 text-5xl sm:text-6xl ${tm.isMainTeam ? "text-yellow" : ""}`}>{t(tm.name)}</h3>
                </div>
                <ArrowUpRight className="h-7 w-7 shrink-0 text-chalk/40 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-yellow" aria-hidden />
              </div>
              <p className="mt-4 text-chalk/65">{tm.intro}</p>
            </div>
            <div className="tibeb-border opacity-60" aria-hidden />
          </Link>
        ))}
      </div>
    </section>
  );
}
