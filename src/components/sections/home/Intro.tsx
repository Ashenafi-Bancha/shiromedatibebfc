import Image from "next/image";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { Counter, FadeIn, RevealImage, SplitReveal } from "@/components/ui/motion";
import { ButtonLink } from "@/components/ui/Button";
import { getT } from "@/i18n/server";

export async function Intro({ text, supporters, teamCount, founded }: { text: string; supporters: number | null; teamCount: number; founded: string }) {
  const { t } = await getT();
  const year = founded.match(/\d{4}/)?.[0];
  return (
    <section id="club" className="surface-light relative overflow-hidden py-24 sm:py-36">
      <Container className="grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <FadeIn y={12}>
            <Eyebrow index="01">{t("The club")}</Eyebrow>
          </FadeIn>
          <div className="mt-10 flex items-end gap-5">
            <p className="display text-[2.9rem] sm:text-[clamp(3.25rem,14vw,12rem)] leading-[0.8] text-weave" aria-label={t("Founded {year}", { year: t(founded) })}>
              {year ? <Counter to={Number(year)} duration={1.6} grouping={false} /> : founded}
            </p>
            <p className="display mb-3 text-3xl text-sky-deep">{t("E.C.")}</p>
          </div>
          <p className="eyebrow mt-4 text-weave/60">{t("Founded in Shiromeda, Addis Ababa")}</p>
          <FadeIn delay={0.2} className="mt-12 hidden lg:block">
            <Image src="/images/crest.webp" alt={t("Shiromeda Tibeb FC crest")} width={180} height={180} className="drop-shadow-[0_20px_40px_rgba(18,26,21,0.18)]" />
          </FadeIn>
        </div>
        <div className="lg:col-span-7">
          <SplitReveal text={t("Many threads. One pattern.")} className="display text-[length:var(--text-display-md)] text-weave" />
          <FadeIn delay={0.15} className="mt-8 max-w-2xl text-lg leading-relaxed text-weave/75 sm:text-xl">
            {text}
          </FadeIn>
          <dl className="mt-12 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-weave/10 bg-weave/10 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { k: t("Teams"), v: <Counter to={teamCount} /> },
              { k: t("Supporters"), v: supporters ? <Counter to={supporters} suffix="+" /> : "—" },
              { k: t("Founded"), v: t(founded) },
              { k: t("Main team league"), v: t("Addis Ababa") },
            ].map((s) => (
              <div key={s.k} className="flex items-baseline justify-between gap-4 bg-chalk p-5 sm:block">
                <dt className="eyebrow text-weave/55">{s.k}</dt>
                <dd className="display text-right text-3xl text-weave sm:mt-2 sm:text-left sm:text-4xl">{s.v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-12 grid gap-4 sm:grid-cols-5">
            <RevealImage src="/images/academy-trio.webp" alt={t("Three young Shiromeda Tibeb FC academy players posing together on the pitch")} sizes="(min-width:1024px) 35vw, 60vw" className="aspect-[4/3] sm:col-span-3 rounded-[var(--radius-card)]" parallax={6} />
            <RevealImage src="/images/coach-1.webp" alt={t("A Shiromeda Tibeb FC coach on the training pitch")} sizes="(min-width:1024px) 22vw, 40vw" className="aspect-[4/3] sm:col-span-2 sm:mt-16 sm:aspect-[3/4] rounded-[var(--radius-card)]" direction="left" parallax={10} />
          </div>
          <FadeIn className="mt-10">
            <ButtonLink href="/about" variant="dark" arrow>
              {t("Our story")}
            </ButtonLink>
          </FadeIn>
        </div>
      </Container>
    </section>
  );
}
