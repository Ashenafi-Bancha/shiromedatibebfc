import Link from "next/link";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { FadeIn, RevealImage, SplitReveal } from "@/components/ui/motion";
import { ButtonLink } from "@/components/ui/Button";
import { getT } from "@/i18n/server";

type S = { slug: string; playerName: string; headline: string; photoUrl: string | null; currentClub: string | null; nationalTeam: string | null; quote: string | null; formerTeam: string | null };

export async function Stories({ stories }: { stories: S[] }) {
  const { t } = await getT();
  const lead = stories[0];
  return (
    <section aria-labelledby="stories-title" className="grain relative overflow-hidden bg-ink-2 py-24 text-chalk sm:py-36">
      <div aria-hidden className="pointer-events-none absolute -left-40 top-1/3 h-[50vh] w-[50vh] rounded-full bg-yellow/10 blur-[140px]" />
      <Container className="relative z-[2] grid gap-14 lg:grid-cols-12 lg:items-center">
        <div className="relative lg:col-span-5">
          <RevealImage
            src={lead?.photoUrl ?? "/images/alumni-gullele.webp"}
            alt={lead ? lead.playerName : t("A Shiromeda Tibeb FC alumnus holding the shirt of his new club")}
            sizes="(min-width:1024px) 40vw, 90vw"
            className="aspect-[4/5] rounded-[var(--radius-card)]"
            parallax={8}
          />
          <div className="absolute -bottom-6 -right-3 hidden rotate-[-4deg] rounded-[var(--radius-card)] bg-yellow px-5 py-3 text-ink shadow-2xl sm:block lg:-right-10">
            <p className="display text-2xl">{t("From Shiromeda")}</p>
            <p className="display text-2xl">{t("to the next level")}</p>
          </div>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <Eyebrow index="05" className="mb-6 text-chalk/70">
            {t("Success stories")}
          </Eyebrow>
          {lead ? (
            <>
              <SplitReveal as="h2" text={lead.headline} className="display text-[length:var(--text-display-md)]" />
              {lead.quote && (
                <FadeIn as="p" className="mt-8 border-l-2 border-yellow pl-6 text-xl italic leading-relaxed text-chalk/85">
                  “{lead.quote}”
                </FadeIn>
              )}
              <FadeIn className="mt-6 font-mono text-xs uppercase tracking-[0.14em] text-chalk/60">
                {lead.playerName}
                {lead.formerTeam ? ` · ${t("Shiromeda {team}", { team: t(lead.formerTeam) })}` : ""}
                {lead.currentClub ? ` → ${lead.currentClub}` : ""}
                {lead.nationalTeam ? ` · ${lead.nationalTeam}` : ""}
              </FadeIn>
              {stories.length > 1 && (
                <ul className="mt-10 divide-y divide-white/10 border-y border-white/10">
                  {stories.slice(1, 4).map((s) => (
                    <li key={s.slug}>
                      <Link href={`/success-stories/${s.slug}`} className="group flex items-center justify-between gap-4 py-4">
                        <span className="display text-2xl group-hover:text-yellow">{s.playerName}</span>
                        <span className="text-right text-sm text-chalk/60">{s.currentClub}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <FadeIn className="mt-10 flex flex-wrap gap-3">
                <ButtonLink href={`/success-stories/${lead.slug}`} arrow>
                  {t("Read the story")}
                </ButtonLink>
                <ButtonLink href="/success-stories" variant="outline" className="text-chalk">
                  {t("All success stories")}
                </ButtonLink>
              </FadeIn>
            </>
          ) : (
            <>
              <SplitReveal as="h2" text={t("Success beyond the academy")} className="display text-[length:var(--text-display-md)]" />
              <FadeIn className="mt-8 max-w-xl text-lg leading-relaxed text-chalk/75">
                {t("Players who grew up in our shirt have gone on to Ethiopian Premier League clubs and national team set-ups. We are gathering their stories, in their own words, to show every young player in Shiromeda what the pathway can lead to.")}
                {/* TODO: confirm with client — replace with published success stories */}
              </FadeIn>
              <FadeIn className="mt-10">
                <ButtonLink href="/success-stories" arrow>
                  {t("Success stories")}
                </ButtonLink>
              </FadeIn>
            </>
          )}
        </div>
      </Container>
    </section>
  );
}
