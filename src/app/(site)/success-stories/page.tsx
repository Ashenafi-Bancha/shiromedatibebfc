import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getStories } from "@/server/queries";
import { Container, EmptyState, PageHero } from "@/components/ui/primitives";
import { FadeIn } from "@/components/ui/motion";
import { ButtonLink } from "@/components/ui/Button";
import { getT } from "@/i18n/server";

export const metadata: Metadata = {
  title: "Success Stories",
  description: "From Shiromeda to the next level: players who developed at Shiromeda Tibeb FC and went on to Premier League clubs and national teams.",
  alternates: { canonical: "/success-stories" },
};
export const revalidate = 300;

export default async function StoriesPage() {
  const [stories, { t }] = await Promise.all([getStories(), getT()]);
  return (
    <>
      <PageHero eyebrow={t("Success stories")} title={t("From Shiromeda to the next level")} lead={t("Players who learned the game in our shirt and carried it further: to Ethiopian Premier League clubs, professional football and national teams.")} />
      <section className="bg-ink pb-24 text-chalk sm:pb-32">
        <Container>
          {stories.length ? (
            <ul className="space-y-24">
              {stories.map((s, i) => (
                <FadeIn as="li" key={s.id}>
                  <Link href={`/success-stories/${s.slug}`} className={`group grid items-center gap-10 lg:grid-cols-12 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`} data-cursor={t("Read")}>
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] bg-ink-3 lg:col-span-5">
                      {s.photoUrl && <Image src={s.photoUrl} alt={s.playerName} fill sizes="(min-width:1024px) 40vw, 90vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-out)] group-hover:scale-105" />}
                    </div>
                    <div className={`lg:col-span-6 ${i % 2 ? "" : "lg:col-start-7"}`}>
                      <p className="eyebrow text-yellow">{[s.formerTeam && t("Shiromeda {team}", { team: t(s.formerTeam) }), s.currentClub, s.nationalTeam].filter(Boolean).join(" → ")}</p>
                      <h2 className="display mt-4 text-[length:var(--text-display-md)] transition-colors group-hover:text-yellow">{s.playerName}</h2>
                      <p className="mt-4 text-2xl text-chalk/85">{s.headline}</p>
                      {s.quote && <p className="mt-6 border-l-2 border-sky pl-5 italic text-chalk/70">“{s.quote}”</p>}
                    </div>
                  </Link>
                </FadeIn>
              ))}
            </ul>
          ) : (
            <EmptyState
              title={t("Stories are being gathered")}
              body={t("We are interviewing former players who progressed from Shiromeda Tibeb FC, so their stories are told accurately and in their own words. Are you one of them? We'd love to hear from you.")}
              action={<ButtonLink href="/contact?topic=alumni" arrow>{t("Share your story")}</ButtonLink>}
            />
          )}
        </Container>
      </section>
    </>
  );
}
