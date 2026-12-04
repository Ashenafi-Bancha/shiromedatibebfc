import Image from "next/image";
import { Container, EmptyState, Eyebrow, SectionHeading } from "@/components/ui/primitives";
import { FadeIn, SplitReveal } from "@/components/ui/motion";
import { MatchRow, NewsCard } from "@/components/ui/cards";
import { ButtonLink } from "@/components/ui/Button";
import { getT } from "@/i18n/server";

type M = Parameters<typeof MatchRow>[0]["m"];
type N = Parameters<typeof NewsCard>[0]["a"];

export async function MatchCentre({ upcoming, results }: { upcoming: M[]; results: M[] }) {
  const { t } = await getT();
  return (
    <section aria-labelledby="mc-title" className="relative overflow-hidden bg-ink py-24 text-chalk sm:py-36">
      <Container className="grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Eyebrow index="06" className="mb-6 text-chalk/70">
            {t("Match centre")}
          </Eyebrow>
          <SplitReveal as="h2" text={t("Matchday is every week")} className="display text-[length:var(--text-display-md)]" />
          <div className="relative mt-10 hidden aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] lg:block">
            <Image src="/images/coin-toss.webp" alt={t("Captains and match officials at the coin toss")} fill sizes="30vw" className="object-cover" />
          </div>
          <ButtonLink href="/matches" variant="outline" className="mt-8 text-chalk" arrow>
            {t("Full match centre")}
          </ButtonLink>
        </div>
        <div className="space-y-14 lg:col-span-7 lg:col-start-6">
          <div>
            <h3 className="eyebrow mb-2 text-yellow">{t("Upcoming")}</h3>
            {upcoming.length ? upcoming.map((m) => <MatchRow key={m.slug} m={m} />) : <EmptyState title={t("No fixtures published yet")} body={t("Upcoming matches for every team appear here once confirmed.")} />}
          </div>
          <div>
            <h3 className="eyebrow mb-2 text-sky">{t("Latest results")}</h3>
            {results.length ? results.map((m) => <MatchRow key={m.slug} m={m} />) : <EmptyState title={t("Results will appear here")} body={t("Only official, confirmed results are published.")} />}
          </div>
        </div>
      </Container>
    </section>
  );
}

export async function LatestNews({ news }: { news: N[] }) {
  const { t } = await getT();
  const [first, ...rest] = news;
  return (
    <section aria-label={t("Latest news")} className="surface-light py-24 sm:py-36">
      <Container>
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading eyebrow={t("Latest news")} index="07" title={t("From the club")} />
          <ButtonLink href="/news" variant="dark" className="self-start lg:self-auto" arrow>
            {t("All news")}
          </ButtonLink>
        </div>
        {first ? (
          <div className="mt-14 grid gap-x-8 gap-y-14 lg:grid-cols-12">
            <FadeIn className="lg:col-span-7">
              <NewsCard a={first} big />
            </FadeIn>
            <div className="grid gap-10 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              {rest.slice(0, 2).map((a, i) => (
                <FadeIn key={a.slug} delay={0.1 * (i + 1)}>
                  <NewsCard a={a} />
                </FadeIn>
              ))}
            </div>
          </div>
        ) : (
          <EmptyState tone="light" className="mt-14" title={t("News is coming soon")} body={t("Club announcements, match reports and academy updates will be published here.")} />
        )}
      </Container>
    </section>
  );
}
