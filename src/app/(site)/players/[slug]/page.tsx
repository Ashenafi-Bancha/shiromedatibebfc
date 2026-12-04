import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPlayer } from "@/server/queries";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { FadeIn, SplitReveal } from "@/components/ui/motion";
import { formatDate, POSITION_LABEL } from "@/lib/site";
import { ButtonLink } from "@/components/ui/Button";
import { getT } from "@/i18n/server";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getPlayer((await params).slug);
  if (!p) return { title: "Player not found" };
  return {
    title: p.fullName,
    description: `${p.fullName}${p.position ? `, ${POSITION_LABEL[p.position]}` : ""} for Shiromeda Tibeb FC ${p.team?.name ?? ""}.`.trim(),
    alternates: { canonical: `/players/${p.slug}` },
    // Youth players: keep profiles out of search engines.
    robots: p.isYouth ? { index: false, follow: false } : undefined,
  };
}

export default async function PlayerPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPlayer((await params).slug);
  if (!p) notFound();
  const { t, lang } = await getT();
  const TOTAL_LABEL: Record<string, string> = { matches: "Matches", goals: "Goals", assists: "Assists" };
  const totals = p.showStats && p.stats.length ? p.stats.reduce((a, s) => ({ matches: a.matches + s.matches, goals: a.goals + s.goals, assists: a.assists + s.assists }), { matches: 0, goals: 0, assists: 0 }) : null;

  return (
    <>
      <section className="grain relative overflow-hidden bg-ink pb-16 pt-32 text-chalk sm:pt-40">
        <div className="pointer-events-none absolute -right-40 top-0 h-[60vh] w-[60vh] rounded-full bg-sky/20 blur-[140px]" aria-hidden />
        <Container className="relative z-[2] grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="relative lg:col-span-5">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[var(--radius-card)] bg-ink-3">
              {p.photoUrl && p.showPhoto ? (
                <Image src={p.photoUrl} alt={p.fullName} fill priority sizes="(min-width:1024px) 40vw, 90vw" className="object-cover" />
              ) : (
                <div className="tibeb-field absolute inset-0 text-sky/20" />
              )}
            </div>
            {p.jerseyNumber !== null && <span className="display absolute -right-4 -top-8 text-[5.5rem] sm:text-[9rem] text-yellow [text-shadow:0_10px_60px_rgba(0,0,0,.6)]">{p.jerseyNumber}</span>}
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Eyebrow className="mb-6 text-chalk/70">{[p.position && t(POSITION_LABEL[p.position]), p.team?.name && t(p.team.name)].filter(Boolean).join(" · ")}</Eyebrow>
            <SplitReveal as="h1" text={p.fullName} immediate className="display text-[length:var(--text-display-lg)]" />
            <dl className="mt-10 grid gap-6 sm:grid-cols-2 md:grid-cols-4">
              {p.team && (
                <div>
                  <dt className="eyebrow text-chalk/50">{t("Team")}</dt>
                  <dd className="mt-1"><Link className="link-underline" href={`/teams/${p.team.slug}`}>{t(p.team.name)}</Link></dd>
                </div>
              )}
              {p.showNationality && p.nationality && (
                <div><dt className="eyebrow text-chalk/50">{t("Nationality")}</dt><dd className="mt-1">{t(p.nationality)}</dd></div>
              )}
              {p.showDateOfBirth && p.dateOfBirth && (
                <div><dt className="eyebrow text-chalk/50">{t("Born")}</dt><dd className="mt-1">{formatDate(p.dateOfBirth, undefined, lang)}</dd></div>
              )}
              {p.season && <div><dt className="eyebrow text-chalk/50">{t("Season")}</dt><dd className="mt-1">{p.season}</dd></div>}
            </dl>
            {totals && (
              <div className="mt-10 grid gap-px sm:grid-cols-3 overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-white/10">
                {Object.entries(totals).map(([k, v]) => (
                  <div key={k} className="bg-ink p-5">
                    <p className="eyebrow text-chalk/55">{t(TOTAL_LABEL[k])}</p>
                    <p className="display mt-1 text-5xl text-yellow">{v}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Container>
      </section>

      <section className="surface-light py-20 sm:py-28">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-7">
            {p.bio && (
              <FadeIn>
                <h2 className="display text-5xl">{t("Biography")}</h2>
                <p className="mt-5 whitespace-pre-line text-lg leading-relaxed text-weave/80">{p.bio}</p>
              </FadeIn>
            )}
            {p.journey && (
              <FadeIn>
                <h2 className="display text-5xl">{t("Football journey")}</h2>
                <p className="mt-5 whitespace-pre-line text-lg leading-relaxed text-weave/80">{p.journey}</p>
              </FadeIn>
            )}
            {!p.bio && !p.journey && <p className="text-weave/60">{t("The club hasn't published a biography for this player yet.")}</p>}
          </div>
          <aside className="space-y-10 lg:col-span-4 lg:col-start-9">
            {p.showStats && p.stats.length > 0 && (
              <div>
                <h2 className="eyebrow mb-3">{t("By season")}</h2>
                <table className="w-full text-left text-sm">
                  <thead className="font-mono text-xs uppercase text-weave/55">
                    <tr><th className="py-2">{t("Season")}</th><th>{t("Apps")}</th><th>{t("Goals")}</th><th>{t("Assists")}</th></tr>
                  </thead>
                  <tbody className="divide-y divide-weave/10">
                    {p.stats.map((s) => (
                      <tr key={s.id}><td className="py-2">{s.season}</td><td>{s.matches}</td><td>{s.goals}</td><td>{s.assists}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {p.career.length > 0 && (
              <div>
                <h2 className="eyebrow mb-3">{t("Career")}</h2>
                <ol className="space-y-3 border-l border-weave/15 pl-5">
                  {p.career.map((c) => (
                    <li key={c.id}>
                      <p className="display text-2xl">{c.club}</p>
                      <p className="text-sm text-weave/60">{[c.level, [c.fromYear, c.toYear].filter(Boolean).join("–")].filter(Boolean).join(" · ")}</p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {p.achievements.length > 0 && (
              <div>
                <h2 className="eyebrow mb-3">{t("Achievements & awards")}</h2>
                <ul className="space-y-2">
                  {p.achievements.map((a) => (
                    <li key={a.id}><span className="font-mono text-sm text-sky-deep">{a.year}</span> {a.title}</li>
                  ))}
                </ul>
              </div>
            )}
            {p.successStory?.published && (
              <ButtonLink href={`/success-stories/${p.successStory.slug}`} variant="dark" arrow>{t("Read the success story")}</ButtonLink>
            )}
          </aside>
        </Container>
      </section>
    </>
  );
}
