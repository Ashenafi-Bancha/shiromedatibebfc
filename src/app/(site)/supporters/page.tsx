import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getSponsors, getSupporters } from "@/server/queries";
import { Container, EmptyState, PageHero } from "@/components/ui/primitives";
import { FadeIn, Marquee, RevealImage } from "@/components/ui/motion";
import { getT } from "@/i18n/server";

export const metadata: Metadata = {
  title: "Supporters & Partners",
  description:
    "With thanks to the organisations, businesses and individuals who have supported Shiromeda Tibeb FC.",
  alternates: { canonical: "/supporters" },
};
export const revalidate = 300;

export default async function SupportersPage() {
  const [supporters, sponsors] = await Promise.all([
    getSupporters(),
    getSponsors(),
  ]);
  const { t, lang } = await getT();
  const current = sponsors.filter((s) => s.isCurrent);
  const past = sponsors.filter((s) => !s.isCurrent);
  return (
    <>
      <PageHero
        eyebrow={t("With thanks")}
        title={t("The people who carried us")}
        lead={t("Every season has been possible because someone stood behind the club. This wall says thank you, and invites you to join them.")}
      />
      <section className="surface-light py-20 sm:py-28">
        <Container className="space-y-20">
          {current.length > 0 && (
            <LogoGrid
              title={t("Current partners")}
              items={current.map((s) => ({
                id: s.id,
                name: s.name,
                logo: s.logoUrl,
                sub: s.package?.name ? t(s.package.name) : null,
              }))}
            />
          )}
          {supporters.length > 0 ? (
            <div>
              <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
                <h2 className="display text-[length:var(--text-display-md)] lg:col-span-7">
                  {t("Thank you for standing with us")}
                </h2>
                <p className="text-lg text-weave/70 lg:col-span-5">
                  {t("Organisations, businesses and friends of the club who have backed Shiromeda Tibeb FC. Boots, kits, time and belief. We remember every one of them.")}
                  {lang === "en" && (
                    <span lang="am" className="ethiopic mt-2 block text-weave">
                      ከልብ እናመሰግናለን!
                    </span>
                  )}
                </p>
              </div>
              <FadeIn className="relative -mx-4 mt-14 sm:mx-0">
                <div
                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-chalk to-transparent sm:w-28"
                  aria-hidden
                />
                <div
                  className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-chalk to-transparent sm:w-28"
                  aria-hidden
                />
                <Marquee duration={70} className="py-4">
                  {[...supporters, ...supporters].map((s, i) => (
                    <figure
                      key={`${s.id}-${i}`}
                      aria-hidden={i >= supporters.length || undefined}
                      className="mx-3 flex w-64 shrink-0 flex-col overflow-hidden rounded-[var(--radius-card)] border border-weave/10 bg-white shadow-[0_18px_40px_-28px_rgba(18,26,21,0.4)] sm:w-72"
                    >
                      <div className="grid aspect-[4/3] place-items-center p-6">
                        {s.logoUrl ? (
                          s.type === "individual" ? (
                            <Image
                              src={s.logoUrl}
                              alt={s.name}
                              width={160}
                              height={160}
                              className="h-32 w-32 rounded-full object-cover ring-4 ring-sky/30 sm:h-36 sm:w-36"
                            />
                          ) : (
                            <Image
                              src={s.logoUrl}
                              alt={t("{name} logo", { name: s.name })}
                              width={320}
                              height={160}
                              className="max-h-24 w-auto max-w-[85%] object-contain"
                            />
                          )
                        ) : (
                          <span className="display text-3xl">{s.name}</span>
                        )}
                      </div>
                      <figcaption
                        className={`display border-t border-weave/10 bg-chalk px-4 py-4 text-center text-2xl ${/[ሀ-፿]/.test(s.name) ? "ethiopic" : ""}`}
                      >
                        {s.website ? (
                          <a
                            href={s.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="link-underline"
                          >
                            {s.name}
                          </a>
                        ) : (
                          s.name
                        )}
                      </figcaption>
                    </figure>
                  ))}
                </Marquee>
              </FadeIn>
            </div>
          ) : (
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <EmptyState
                tone="light"
                title={t("Our thank-you wall is being prepared")}
                body={t("The club is confirming the names of past and present supporters, and how each would like to be recognised, before publishing them.")}
              />
              <RevealImage
                src="/images/recognition.webp"
                alt={t("Club representatives presenting a framed shirt in recognition of support")}
                sizes="(min-width:1024px) 45vw, 90vw"
                className="aspect-[4/5] rounded-[var(--radius-card)]"
              />
            </div>
          )}
          {past.length > 0 && (
            <LogoGrid
              title={t("Past partners")}
              items={past.map((s) => ({
                id: s.id,
                name: s.name,
                logo: s.logoUrl,
                sub: null,
              }))}
            />
          )}
        </Container>
      </section>

      <section
        aria-labelledby="join-them"
        className="grain relative overflow-hidden bg-ink py-24 text-chalk sm:py-32"
      >
        <div
          className="tibeb-field pointer-events-none absolute inset-0 opacity-[0.06]"
          aria-hidden
        />
        <Container className="relative">
          <p className="eyebrow text-yellow">{t("Your name could be next")}</p>
          <h2
            id="join-them"
            className="display mt-4 max-w-[16ch] text-[length:var(--text-display-lg)]"
          >
            {t("Stand with us, like they did")}
          </h2>
          <p className="mt-6 max-w-2xl text-lg text-chalk/70">
            {t("Behind every training session there is a ball someone donated, a kit someone paid for, a ride someone gave. Join the people on this wall and help raise a wise, disciplined generation in Shiromeda.")}
          </p>
          <ul className="mt-14 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-white/10 md:grid-cols-3">
            {[
              {
                href: "/support",
                k: "Give",
                t: "Support the club",
                d: "A one-time gift for boots, balls, kits or tournament travel. Every verified gift is acknowledged.",
                c: "text-yellow",
              },
              {
                href: "/sponsorship",
                k: "Partner",
                t: "Become a sponsor",
                d: "Put your organisation or business behind six teams and a neighbourhood that loves football.",
                c: "text-sky",
              },
              {
                href: "/membership",
                k: "Belong",
                t: "Become a member",
                d: "Join as a fan member, get your digital club ID and back the club every season.",
                c: "text-green",
              },
            ].map((o, i) => (
              <FadeIn as="li" key={o.href} delay={i * 0.08} className="bg-ink">
                <Link
                  href={o.href}
                  className="group flex h-full flex-col p-8 transition-colors hover:bg-white/[0.04] sm:p-10"
                >
                  <span className={`eyebrow ${o.c}`}>{t(o.k)}</span>
                  <span className="display mt-3 text-4xl">{t(o.t)}</span>
                  <span className="mt-3 text-chalk/65">{t(o.d)}</span>
                  <span className="eyebrow mt-8 text-chalk/80 transition-transform group-hover:translate-x-1">
                    {t("Get started")} →
                  </span>
                </Link>
              </FadeIn>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}

function LogoGrid({
  title,
  items,
}: {
  title: string;
  items: {
    id: string;
    name: string;
    logo: string | null;
    sub: string | null;
  }[];
}) {
  return (
    <div>
      <h2 className="display text-[length:var(--text-display-sm)]">{title}</h2>
      <ul className="mt-8 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-weave/10 bg-weave/10 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((s) => (
          <li
            key={s.id}
            className="grid aspect-[3/2] place-items-center bg-chalk p-6 text-center"
          >
            {s.logo ? (
              <Image
                src={s.logo}
                alt={s.name}
                width={160}
                height={80}
                className="max-h-16 w-auto object-contain"
              />
            ) : (
              <span className="display text-2xl">{s.name}</span>
            )}
            {s.sub && <span className="eyebrow text-weave/50">{s.sub}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
