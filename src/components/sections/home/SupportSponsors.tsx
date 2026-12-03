import Image from "next/image";
import Link from "next/link";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { FadeIn, Marquee, SplitReveal } from "@/components/ui/motion";
import { ButtonLink } from "@/components/ui/Button";
import { birr } from "@/lib/site";

type Campaign = { slug: string; title: string; summary: string; targetAmount: number | null; raised: number; coverUrl: string | null };
type Sponsor = { id: string; name: string; logoUrl: string | null; website: string | null };
type Supporter = { id: string; name: string; logoUrl: string | null; type: string };

export function Progress({ raised, target, tone = "dark" }: { raised: number; target: number | null; tone?: "dark" | "light" }) {
  const pct = target ? Math.min(100, Math.round((raised / target) * 100)) : null;
  return (
    <div>
      <div className={`h-2 overflow-hidden rounded-full ${tone === "dark" ? "bg-white/10" : "bg-weave/10"}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct ?? undefined} aria-label="Verified contributions toward target">
        <div className="h-full rounded-full bg-gradient-to-r from-sky via-green to-yellow transition-[width] duration-[1.6s] ease-[var(--ease-out)]" style={{ width: `${pct ?? (raised ? 100 : 0)}%` }} />
      </div>
      <p className="mt-2 flex justify-between font-mono text-xs uppercase tracking-[0.1em] opacity-70">
        <span>{birr(raised)} verified</span>
        {target ? <span>{pct}% of {birr(target)}</span> : null}
      </p>
    </div>
  );
}

export function SupportSplit({ campaigns }: { campaigns: Campaign[] }) {
  const active = campaigns[0];
  return (
    <section aria-label="Sponsorship and fundraising" className="surface-light py-24 sm:py-36">
      <Container>
        <Eyebrow index="09" className="mb-6">
          Back the club
        </Eyebrow>
        <SplitReveal as="h2" text="Invest in the next generation" className="display max-w-[14ch] text-[length:var(--text-display-lg)]" />
        <div className="mt-16 grid gap-5 lg:grid-cols-2">
          <FadeIn className="group relative isolate flex min-h-[520px] flex-col justify-end overflow-hidden rounded-[var(--radius-card)] bg-ink p-8 text-chalk sm:p-10">
            <Image src="/images/main-team-walkout.webp" alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="-z-10 object-cover opacity-55 transition-transform duration-[1.6s] ease-[var(--ease-out)] group-hover:scale-105" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
            <p className="eyebrow text-yellow">Sponsorship & partnership</p>
            <h3 className="display mt-3 text-5xl sm:text-6xl">Become a partner</h3>
            <p className="mt-4 max-w-md text-chalk/75">Put your organisation behind six teams, a growing supporter base and a neighbourhood that loves football. Packages from community partners to principal sponsors.</p>
            <div className="mt-8">
              <ButtonLink href="/sponsorship" arrow>
                Partnership opportunities
              </ButtonLink>
            </div>
          </FadeIn>
          <FadeIn delay={0.1} className="relative flex min-h-[520px] flex-col justify-between overflow-hidden rounded-[var(--radius-card)] bg-yellow p-8 text-ink sm:p-10">
            <div className="tibeb-field pointer-events-none absolute inset-0 text-ink/[0.06]" aria-hidden />
            <div className="relative">
              <p className="eyebrow">Support the club</p>
              {active ? (
                <>
                  <h3 className="display mt-3 text-5xl sm:text-6xl">{active.title}</h3>
                  <p className="mt-4 max-w-md text-ink/75">{active.summary}</p>
                </>
              ) : (
                <>
                  <h3 className="display mt-3 text-5xl sm:text-6xl">Every contribution counts</h3>
                  <p className="mt-4 max-w-md text-ink/75">Boots, balls, kits, tournament travel and coach education. One-time contributions go straight into the season, and every verified gift is acknowledged.</p>
                </>
              )}
            </div>
            <div className="relative mt-8">
              {active && <Progress raised={active.raised} target={active.targetAmount} tone="light" />}
              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink href={active ? `/support/${active.slug}` : "/support"} variant="dark" arrow>
                  {active ? "Contribute" : "Ways to support"}
                </ButtonLink>
              </div>
            </div>
          </FadeIn>
        </div>
      </Container>
    </section>
  );
}

export function SponsorWall({ sponsors, supporters }: { sponsors: Sponsor[]; supporters: Supporter[] }) {
  const all = [
    ...sponsors.map((s) => ({ id: s.id, name: s.name, logo: s.logoUrl, round: false })),
    ...supporters.map((s) => ({ id: s.id, name: s.name, logo: s.logoUrl, round: s.type === "individual" })),
  ];
  return (
    <section aria-labelledby="thanks-title" className="surface-light border-t border-weave/10 py-20 sm:py-24">
      <Container className="mb-12 grid gap-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="eyebrow">Partners & supporters, past and present</p>
          <h2 id="thanks-title" className="display mt-3 text-[length:var(--text-display-sm)]">
            Thank you to everyone who stood with us <span lang="am" className="ethiopic text-sky-deep">· እናመሰግናለን</span>
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 lg:col-span-5 lg:justify-end">
          <Link href="/supporters" className="link-underline eyebrow">
            Meet our supporters →
          </Link>
          <ButtonLink href="/support" variant="dark" arrow>
            Support like them
          </ButtonLink>
        </div>
      </Container>
      {all.length ? (
        <Marquee reverse duration={60}>
          {[...all, ...all].map((s, i) => (
            <figure key={`${s.id}-${i}`} aria-hidden={i >= all.length || undefined} className="flex w-52 shrink-0 flex-col items-center gap-3 px-6">
              <span className="grid h-20 place-items-center">
                {s.logo ? (
                  <Image
                    src={s.logo}
                    alt={s.name}
                    width={s.round ? 80 : 180}
                    height={s.round ? 80 : 80}
                    className={s.round ? "h-20 w-20 rounded-full object-cover ring-2 ring-sky/30" : "max-h-16 w-auto max-w-[170px] object-contain"}
                  />
                ) : null}
              </span>
              <figcaption className={`text-center text-sm font-semibold text-weave/80 ${/[ሀ-፿]/.test(s.name) ? "ethiopic" : ""}`}>{s.name}</figcaption>
            </figure>
          ))}
        </Marquee>
      ) : (
        <Container>
          <p className="display text-3xl text-weave/50 sm:text-4xl">
            Your logo could be here. <Link href="/sponsorship" className="link-underline text-sky-deep">Become a partner</Link>
          </p>
        </Container>
      )}
    </section>
  );
}
