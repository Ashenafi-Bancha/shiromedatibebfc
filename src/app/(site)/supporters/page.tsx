import type { Metadata } from "next";
import Image from "next/image";
import { getSponsors, getSupporters } from "@/server/queries";
import { Container, EmptyState, PageHero } from "@/components/ui/primitives";
import { FadeIn, RevealImage } from "@/components/ui/motion";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Supporters & Partners",
  description: "With thanks to the organisations, businesses and individuals who have supported Shiromeda Tibeb FC.",
  alternates: { canonical: "/supporters" },
};
export const revalidate = 300;

export default async function SupportersPage() {
  const [supporters, sponsors] = await Promise.all([getSupporters(), getSponsors()]);
  const current = sponsors.filter((s) => s.isCurrent);
  const past = sponsors.filter((s) => !s.isCurrent);
  return (
    <>
      <PageHero eyebrow="With thanks" title="The people who carried us" lead="Every season has been possible because someone stood behind the club. This wall remembers them." />
      <section className="surface-light py-20 sm:py-28">
        <Container className="space-y-20">
          {current.length > 0 && <LogoGrid title="Current partners" items={current.map((s) => ({ id: s.id, name: s.name, logo: s.logoUrl, sub: s.package?.name ?? null }))} />}
          {supporters.length > 0 ? (
            <div>
              <h2 className="display text-[length:var(--text-display-sm)]">Supporters through the years</h2>
              <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {supporters.map((s, i) => (
                  <FadeIn as="li" key={s.id} delay={(i % 3) * 0.05} className={`rounded-[var(--radius-card)] border p-6 ${s.featured ? "border-sky bg-sky/5" : "border-weave/10"}`}>
                    <div className="flex items-center gap-4">
                      {s.logoUrl && <Image src={s.logoUrl} alt="" width={56} height={56} className="h-14 w-14 rounded-full object-cover" />}
                      <div>
                        <p className="display text-2xl">{s.name}</p>
                        <p className="eyebrow text-weave/55">{[s.type, s.period].filter(Boolean).join(" · ")}</p>
                      </div>
                    </div>
                    {s.contributionType && <p className="mt-4 text-sm font-semibold">{s.contributionType}</p>}
                    {s.description && <p className="mt-2 text-sm text-weave/70">{s.description}</p>}
                    {s.message && <p className="mt-4 border-l-2 border-yellow-deep pl-3 text-sm italic">{s.message}</p>}
                  </FadeIn>
                ))}
              </ul>
            </div>
          ) : (
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <EmptyState tone="light" title="Our thank-you wall is being prepared" body="The club is confirming the names of past and present supporters, and how each would like to be recognised, before publishing them." />
              <RevealImage src="/images/recognition.webp" alt="Club representatives presenting a framed shirt in recognition of support" sizes="(min-width:1024px) 45vw, 90vw" className="aspect-[4/5] rounded-[var(--radius-card)]" />
            </div>
          )}
          {past.length > 0 && <LogoGrid title="Past partners" items={past.map((s) => ({ id: s.id, name: s.name, logo: s.logoUrl, sub: null }))} />}
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/sponsorship" variant="dark" arrow>Become a partner</ButtonLink>
            <ButtonLink href="/support" variant="outline">Support a campaign</ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}

function LogoGrid({ title, items }: { title: string; items: { id: string; name: string; logo: string | null; sub: string | null }[] }) {
  return (
    <div>
      <h2 className="display text-[length:var(--text-display-sm)]">{title}</h2>
      <ul className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-card)] border border-weave/10 bg-weave/10 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((s) => (
          <li key={s.id} className="grid aspect-[3/2] place-items-center bg-chalk p-6 text-center">
            {s.logo ? <Image src={s.logo} alt={s.name} width={160} height={80} className="max-h-16 w-auto object-contain" /> : <span className="display text-2xl">{s.name}</span>}
            {s.sub && <span className="eyebrow text-weave/50">{s.sub}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
