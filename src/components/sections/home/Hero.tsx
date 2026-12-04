import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/primitives";
import { FadeIn, Marquee, SplitReveal } from "@/components/ui/motion";
import { getT } from "@/i18n/server";

const CATEGORIES = ["U7", "U10", "U13", "U15", "U17", "Main Team"];

export async function Hero({ headline, intro, founded }: { headline: string; intro: string; founded: string }) {
  const { t, lang } = await getT();
  // Headline is editable in the admin; split on sentence ends (. or ።) to get one line per idea.
  const lines = headline.split(/(?<=[.።])\s+/).filter(Boolean);
  return (
    <section aria-label={t("Introduction")} className="grain relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink">
      {/* Team photo background */}
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        <Image
          src="/images/main-team-official.webp"
          alt=""
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          quality={80}
          className="hero-photo object-cover object-[62%_35%] lg:object-[center_35%]"
        />
      </div>
      {/* Legibility: dark wash on the text side, vignette top and bottom, brand tint */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/25 lg:via-ink/55 lg:to-ink/10" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/70" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-br from-sky/10 via-transparent to-green/10 mix-blend-overlay" />

      <Container className="relative z-[2] flex flex-1 flex-col justify-center pb-40 pt-32 lg:pb-36">
        <FadeIn y={10} delay={0.1}>
          <p className="eyebrow flex flex-wrap items-center gap-x-4 gap-y-2 text-chalk/70">
            <span className="text-yellow">{t("Est. {year}", { year: t(founded) })}</span>
            <span className="h-px w-8 bg-chalk/40" aria-hidden />
            <span>{t("Shiromeda · Addis Ababa")}</span>
            {lang === "en" && <span className="ethiopic text-sm tracking-normal text-chalk/60">ሽሮሜዳ ጥበብ</span>}
          </p>
        </FadeIn>
        <h1 className="display mt-6 text-[clamp(1.9rem,7vw,8rem)] text-chalk" aria-label={headline}>
          {lines.map((line, i) => (
            <SplitReveal
              key={i}
              as="span"
              text={line}
              immediate
              delay={0.25 + i * 0.18}
              className={`block ${i === 1 ? "text-yellow" : ""} ${i === 2 ? "lg:pl-[8vw]" : ""}`}
            />
          ))}
        </h1>
        {intro && (
          <FadeIn delay={0.8} className="mt-8 max-w-xl text-base leading-relaxed text-chalk/75 sm:text-lg">
            {intro}
          </FadeIn>
        )}
        <FadeIn delay={0.95} className="mt-10 flex flex-wrap items-center gap-3">
          <ButtonLink href="/about" arrow>
            {t("Explore the club")}
          </ButtonLink>
          <ButtonLink href="/membership" variant="outline" className="text-chalk">
            {t("Join the community")}
          </ButtonLink>
          <ButtonLink href="/support" variant="ghost" className="text-chalk" arrow>
            {t("Support the club")}
          </ButtonLink>
        </FadeIn>
      </Container>

      <div className="absolute inset-x-0 bottom-0 z-[2] border-t border-white/10 bg-ink/40 py-4 backdrop-blur-md">
        <Marquee>
          {[...CATEGORIES, ...CATEGORIES].map((c, i) => (
            <span key={i} className="display flex items-center gap-8 px-4 text-2xl text-chalk/80 sm:text-3xl">
              {t(c)}
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                <path d="M7 0 14 7 7 14 0 7Z" fill={i % 3 === 0 ? "#FCEE2E" : i % 3 === 1 ? "#1CB6DE" : "#86C23A"} />
              </svg>
            </span>
          ))}
        </Marquee>
      </div>
      <a href="#club" className="eyebrow absolute bottom-24 right-6 z-[2] hidden items-center gap-3 text-chalk/60 hover:text-chalk lg:flex">
        {t("Scroll")}
        <span className="relative block h-10 w-px overflow-hidden bg-chalk/20" aria-hidden>
          <span className="absolute inset-x-0 top-0 h-1/2 animate-pulse bg-yellow" />
        </span>
      </a>
    </section>
  );
}
