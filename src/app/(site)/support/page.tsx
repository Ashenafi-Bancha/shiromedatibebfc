import type { Metadata } from "next";
import { PaymentAccounts } from "@/components/sections/PaymentAccounts";
import Image from "next/image";
import Link from "next/link";
import { getCampaigns, getSettings } from "@/server/queries";
import { Container, EmptyState, PageHero } from "@/components/ui/primitives";
import { FadeIn } from "@/components/ui/motion";
import { Progress } from "@/components/sections/home/SupportSponsors";
import { DonationForm } from "@/components/sections/forms";
import { formatDate } from "@/lib/site";
import { getT } from "@/i18n/server";
import { pick } from "@/i18n";

export const metadata: Metadata = {
  title: "Support the Club",
  description: "Support Shiromeda Tibeb FC's fundraising campaigns for equipment, kits, travel and youth development.",
  alternates: { canonical: "/support" },
};
export const revalidate = 60;

export default async function SupportPage() {
  const [campaigns, s, { t, lang }] = await Promise.all([getCampaigns(), getSettings(), getT()]);
  const active = campaigns.filter((c) => c.status === "ACTIVE");
  const past = campaigns.filter((c) => c.status === "COMPLETED");
  return (
    <>
      <PageHero eyebrow={t("Support the club")} title={t("Every ball, every boot, every bus")} lead={t("Contributions fund equipment, kits, tournament travel, coach education and facilities. Only verified contributions are counted in campaign totals.")} />
      <section className="bg-ink pb-24 text-chalk">
        <Container>
          {active.length ? (
            <ul className="grid gap-5 md:grid-cols-2">
              {active.map((c, i) => (
                <FadeIn as="li" key={c.id} delay={i * 0.06}>
                  <Link href={`/support/${c.slug}`} className="group block overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-ink-2" data-cursor={t("View")}>
                    <div className="relative aspect-[16/9] overflow-hidden">
                      <Image src={c.coverUrl ?? "/images/youth-group.webp"} alt="" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-out)] group-hover:scale-105" />
                    </div>
                    <div className="p-7">
                      <h2 className="display text-4xl group-hover:text-yellow">{c.title}</h2>
                      <p className="mt-3 text-chalk/70">{c.summary}</p>
                      <div className="mt-6"><Progress raised={c.raised} target={c.targetAmount} /></div>
                      {c.deadline && <p className="eyebrow mt-4 text-chalk/50">{t("Until {date}", { date: formatDate(c.deadline, undefined, lang) })}</p>}
                    </div>
                  </Link>
                </FadeIn>
              ))}
            </ul>
          ) : (
            <EmptyState title={t("No active campaign right now")} body={t("You can still make a general contribution to the club below.")} />
          )}
        </Container>
      </section>
      <section className="surface-light py-20 sm:py-28" id="give">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="display text-[length:var(--text-display-md)]">{t("General contribution")}</h2>
            <p className="mt-4 text-weave/70">{t("Copy an account number, transfer from your phone or at a branch, then send us your receipt with the form.")}</p>
            <div className="mt-10">
              <PaymentAccounts cbe={s?.cbeAccount} telebirr={s?.telebirrNumber} note={pick(lang, s?.paymentInstructions ?? "", s?.paymentInstructionsAm)} />
            </div>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <div className="lg:sticky lg:top-28">
              <h3 className="display text-4xl">{t("Send your receipt")}</h3>
              <p className="mb-8 mt-2 text-sm text-weave/65">{t("Every verified gift is acknowledged.")}</p>
              <DonationForm />
            </div>
          </div>
        </Container>
      </section>
      {past.length > 0 && (
        <section className="bg-ink py-20 text-chalk">
          <Container>
            <h2 className="display text-4xl">{t("Completed campaigns")}</h2>
            <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
              {past.map((c) => (
                <li key={c.id}><Link href={`/support/${c.slug}`} className="flex justify-between gap-4 py-4 hover:text-yellow"><span className="display text-2xl">{c.title}</span><span className="font-mono text-sm text-chalk/60">{c.raised.toLocaleString("en-US")} {t("ETB")}</span></Link></li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
