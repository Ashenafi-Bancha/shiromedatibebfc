import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getStory } from "@/server/queries";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { FadeIn, SplitReveal } from "@/components/ui/motion";
import { ButtonLink } from "@/components/ui/Button";
import { VideoEmbed } from "@/components/ui/VideoEmbed";
import { getT } from "@/i18n/server";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = await getStory((await params).slug);
  if (!s) return { title: "Story not found" };
  return { title: `${s.playerName} — Success Story`, description: s.headline, alternates: { canonical: `/success-stories/${s.slug}` }, openGraph: s.photoUrl ? { images: [s.photoUrl] } : undefined };
}

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const s = await getStory((await params).slug);
  if (!s) notFound();
  const { t } = await getT();
  const blocks = [
    { k: "Development journey", v: s.journey },
    { k: "Achievements", v: s.achievements },
    { k: "Career milestones", v: s.milestones },
  ].filter((b) => b.v);
  return (
    <article>
      <header className="grain relative isolate flex min-h-[92svh] items-end overflow-hidden bg-ink text-chalk">
        {s.photoUrl && <Image src={s.photoUrl} alt={s.playerName} fill priority sizes="100vw" className="-z-10 object-cover object-top" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
        <Container className="relative z-[2] pb-16 pt-40">
          <Eyebrow className="mb-6 text-yellow">{[s.formerTeam && t("Shiromeda {team}", { team: t(s.formerTeam) }), s.currentClub, s.nationalTeam].filter(Boolean).join(" → ")}</Eyebrow>
          <SplitReveal as="h1" text={s.playerName} immediate className="display text-[length:var(--text-display-xl)]" />
          <FadeIn delay={0.3} className="mt-4 max-w-3xl text-2xl text-chalk/85">{s.headline}</FadeIn>
        </Container>
      </header>
      <section className="surface-light py-20 sm:py-28">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="whitespace-pre-line text-xl leading-relaxed text-weave/85 first-letter:float-left first-letter:mr-3 first-letter:font-[family-name:var(--font-display)] first-letter:text-8xl first-letter:leading-[0.8] first-letter:text-sky-deep">{s.story}</p>
            {s.videoUrl && <div className="mt-12"><VideoEmbed url={s.videoUrl} title={t("{match} highlights", { match: s.playerName })} /></div>}
          </div>
          <aside className="space-y-10 lg:col-span-4 lg:col-start-9">
            {s.quote && <blockquote className="display border-l-4 border-yellow pl-6 text-4xl leading-[1.05]">“{s.quote}”</blockquote>}
            {blocks.map((b) => (
              <div key={b.k}>
                <h2 className="eyebrow mb-3">{t(b.k)}</h2>
                <p className="whitespace-pre-line text-weave/75">{b.v}</p>
              </div>
            ))}
            <ButtonLink href="/success-stories" variant="dark" arrow>{t("More stories")}</ButtonLink>
          </aside>
        </Container>
      </section>
    </article>
  );
}
