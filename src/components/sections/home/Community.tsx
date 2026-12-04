import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { Counter, FadeIn, RevealImage, SplitReveal } from "@/components/ui/motion";
import { ButtonLink } from "@/components/ui/Button";
import { birr } from "@/lib/site";
import { getT } from "@/i18n/server";

type Level = { slug: string; name: string; fee: number; color: string; description: string; benefits: string[] };
type Achievement = { id: string; title: string; year: string | null; description: string };

export async function Achievements({ items }: { items: Achievement[] }) {
  if (!items.length) return null;
  const { t } = await getT();
  return (
    <section aria-label={t("Club achievements")} className="bg-ink-2 py-24 text-chalk sm:py-32">
      <Container className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Eyebrow className="mb-6 text-chalk/70">{t("Honours")}</Eyebrow>
          <SplitReveal as="h2" text={t("Earned on the pitch")} className="display text-[length:var(--text-display-md)]" />
          <div className="relative mt-10 aspect-[4/5] overflow-hidden rounded-[var(--radius-card)]">
            <Image src="/images/medal-day.webp" alt={t("Shiromeda Tibeb FC players wearing medals at a stadium")} fill sizes="(min-width:1024px) 30vw, 90vw" className="object-cover" />
          </div>
        </div>
        <ol className="divide-y divide-white/10 border-y border-white/10 lg:col-span-7 lg:col-start-6">
          {items.map((a, i) => (
            <FadeIn as="li" key={a.id} delay={i * 0.05} className="grid grid-cols-[80px_1fr] gap-6 py-7">
              <span className="display text-3xl text-yellow">{a.year ?? "—"}</span>
              <div>
                <p className="display text-3xl">{a.title}</p>
                {a.description && <p className="mt-2 text-chalk/65">{a.description}</p>}
              </div>
            </FadeIn>
          ))}
        </ol>
      </Container>
    </section>
  );
}

export async function Community({ supporters, levels }: { supporters: number | null; levels: Level[] }) {
  const { t } = await getT();
  return (
    <section aria-labelledby="community-title" className="grain relative overflow-hidden bg-ink py-24 text-chalk sm:py-36">
      <div aria-hidden className="pointer-events-none absolute right-[-10%] top-0 h-[60vh] w-[60vh] rounded-full bg-green/15 blur-[140px]" />
      <Container className="relative z-[2]">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow index="08" className="mb-6 text-chalk/70">
              {t("Fan community")}
            </Eyebrow>
            {supporters ? (
              <p className="display text-[2.9rem] sm:text-[clamp(3.5rem,16vw,14rem)] leading-[0.8] text-yellow">
                <Counter to={supporters} suffix="+" />
              </p>
            ) : null}
            <SplitReveal as="h2" text={t("Supporters. Make it official.")} className="display mt-4 text-[length:var(--text-display-md)]" />
            <FadeIn className="mt-6 max-w-xl text-lg text-chalk/75">
              {t("Our community already fills the touchline. Membership turns that support into something the club can count on: equipment, travel and coaching for the next generation, and a digital member ID with your name on it.")}
            </FadeIn>
          </div>
          <div className="lg:col-span-5">
            <RevealImage src="/images/youth-group.webp" alt={t("A group of young Shiromeda Tibeb FC players and friends at the training ground")} sizes="(min-width:1024px) 38vw, 90vw" className="aspect-[4/3] rounded-[var(--radius-card)]" direction="right" />
          </div>
        </div>

        {levels.length > 0 && (
          <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {levels.map((l, i) => (
              <FadeIn as="li" key={l.slug} delay={i * 0.08}>
                <Link
                  href={`/membership/register?level=${l.slug}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md transition-colors duration-500 hover:border-white/30"
                >
                  <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: l.color }} />
                  <p className="display text-3xl">{t(l.name)}</p>
                  <p className="mt-1 font-mono text-sm" style={{ color: l.color }}>
                    {t("{amount} / year", { amount: birr(l.fee) })}
                  </p>
                  <ul className="mt-5 space-y-2 text-sm text-chalk/70">
                    {l.benefits.slice(0, 3).map((b) => (
                      <li key={b} className="flex gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-green" aria-hidden />
                        {t(b)}
                      </li>
                    ))}
                  </ul>
                  <span className="eyebrow mt-auto pt-6 text-chalk/60 transition-colors group-hover:text-yellow">{t("Choose {level}", { level: t(l.name) })} →</span>
                </Link>
              </FadeIn>
            ))}
          </ul>
        )}
        <FadeIn className="mt-12 flex flex-wrap gap-3">
          <ButtonLink href="/membership" arrow>
            {t("Join the community")}
          </ButtonLink>
          <ButtonLink href="/account" variant="outline" className="text-chalk">
            {t("Already a member? Sign in")}
          </ButtonLink>
        </FadeIn>
      </Container>
    </section>
  );
}
