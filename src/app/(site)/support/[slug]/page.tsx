import { PaymentAccounts } from "@/components/sections/PaymentAccounts";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getCampaign, getSettings } from "@/server/queries";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { SplitReveal } from "@/components/ui/motion";
import { Progress } from "@/components/sections/home/SupportSponsors";
import { DonationForm } from "@/components/sections/forms";
import { RichText } from "@/components/ui/RichText";
import { formatDate } from "@/lib/site";
import { getT } from "@/i18n/server";
import { pick } from "@/i18n";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await getCampaign((await params).slug);
  return c ? { title: c.title, description: c.summary, alternates: { canonical: `/support/${c.slug}` }, openGraph: c.coverUrl ? { images: [c.coverUrl] } : undefined } : { title: "Campaign not found" };
}

export default async function CampaignPage({ params }: { params: Promise<{ slug: string }> }) {
  const [c, s] = await Promise.all([getCampaign((await params).slug), getSettings()]);
  if (!c) notFound();
  const { t, lang } = await getT();
  const open = c.status === "ACTIVE";
  return (
    <>
      <section className="grain relative isolate overflow-hidden bg-ink pb-16 pt-36 text-chalk sm:pt-44">
        <Image src={c.coverUrl ?? "/images/youth-group.webp"} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-30" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/70 to-ink/40" />
        <Container className="relative z-[2] max-w-5xl">
          <Eyebrow className="mb-6 text-yellow">{t(open ? "Active campaign" : c.status === "COMPLETED" ? "Completed" : "Paused")}</Eyebrow>
          <SplitReveal as="h1" text={c.title} immediate className="display text-[length:var(--text-display-lg)]" />
          <p className="mt-6 max-w-2xl text-xl text-chalk/80">{c.summary}</p>
          <div className="mt-10 max-w-xl"><Progress raised={c.raised} target={c.targetAmount} /></div>
          <p className="eyebrow mt-4 text-chalk/60">{t(c.donorCount === 1 ? "{n} verified contribution" : "{n} verified contributions", { n: c.donorCount })}{c.deadline ? ` · ${t("until {date}", { date: formatDate(c.deadline, undefined, lang) })}` : ""}</p>
        </Container>
      </section>
      <section className="surface-light py-20 sm:py-28">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <RichText text={c.description} className="text-lg leading-relaxed text-weave/85" />
            {c.purpose && (<><h2 className="eyebrow mb-3 mt-10">{t("What it pays for")}</h2><RichText text={c.purpose} className="text-weave/80" /></>)}
            {c.transparency && (<><h2 className="eyebrow mb-3 mt-10">{t("Transparency")}</h2><RichText text={c.transparency} className="text-weave/80" /></>)}
            {c.updates.length > 0 && (
              <div className="mt-14">
                <h2 className="display text-4xl">{t("Updates")}</h2>
                <ol className="mt-6 space-y-8 border-l border-weave/15 pl-6">
                  {c.updates.map((u) => (
                    <li key={u.id}>
                      <p className="eyebrow text-sky-deep">{formatDate(u.createdAt, undefined, lang)}</p>
                      <p className="display mt-1 text-2xl">{u.title}</p>
                      <RichText text={u.body} className="mt-2 text-weave/75" />
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {c.supporters.length > 0 && (
              <div className="mt-14">
                <h2 className="eyebrow mb-3">{t("With thanks to")}</h2>
                <p className="text-weave/75">{c.supporters.map((x) => x.donorName).join(" · ")}</p>
              </div>
            )}
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            {open ? (
              <div className="lg:sticky lg:top-28">
                <h2 className="display text-4xl">{t("Contribute")}</h2>
                <div className="mt-6">
                  <PaymentAccounts stacked cbe={s?.cbeAccount} telebirr={s?.telebirrNumber} note={c.instructions || pick(lang, s?.paymentInstructions ?? "", s?.paymentInstructionsAm)} />
                </div>
                <div className="mt-10"><DonationForm campaignId={c.id} /></div>
              </div>
            ) : (
              <p className="text-weave/70">{t("This campaign isn't taking contributions right now. Thank you to everyone who supported it.")}</p>
            )}
          </div>
        </Container>
      </section>
    </>
  );
}
