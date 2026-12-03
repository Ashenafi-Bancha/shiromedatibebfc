import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCampaigns, getSettings } from "@/server/queries";
import { Container, EmptyState, PageHero } from "@/components/ui/primitives";
import { FadeIn } from "@/components/ui/motion";
import { Progress } from "@/components/sections/home/SupportSponsors";
import { DonationForm } from "@/components/sections/forms";
import { formatDate } from "@/lib/site";

export const metadata: Metadata = {
  title: "Support the Club",
  description: "Support Shiromeda Tibeb FC's fundraising campaigns for equipment, kits, travel and youth development.",
  alternates: { canonical: "/support" },
};
export const revalidate = 60;

export default async function SupportPage() {
  const [campaigns, s] = await Promise.all([getCampaigns(), getSettings()]);
  const active = campaigns.filter((c) => c.status === "ACTIVE");
  const past = campaigns.filter((c) => c.status === "COMPLETED");
  return (
    <>
      <PageHero eyebrow="Support the club" title="Every ball, every boot, every bus" lead="Contributions fund equipment, kits, tournament travel, coach education and facilities. Only verified contributions are counted in campaign totals." />
      <section className="bg-ink pb-24 text-chalk">
        <Container>
          {active.length ? (
            <ul className="grid gap-5 md:grid-cols-2">
              {active.map((c, i) => (
                <FadeIn as="li" key={c.id} delay={i * 0.06}>
                  <Link href={`/support/${c.slug}`} className="group block overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-ink-2" data-cursor="View">
                    <div className="relative aspect-[16/9] overflow-hidden">
                      <Image src={c.coverUrl ?? "/images/youth-group.webp"} alt="" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-out)] group-hover:scale-105" />
                    </div>
                    <div className="p-7">
                      <h2 className="display text-4xl group-hover:text-yellow">{c.title}</h2>
                      <p className="mt-3 text-chalk/70">{c.summary}</p>
                      <div className="mt-6"><Progress raised={c.raised} target={c.targetAmount} /></div>
                      {c.deadline && <p className="eyebrow mt-4 text-chalk/50">Until {formatDate(c.deadline)}</p>}
                    </div>
                  </Link>
                </FadeIn>
              ))}
            </ul>
          ) : (
            <EmptyState title="No active campaign right now" body="You can still make a general contribution to the club below." />
          )}
        </Container>
      </section>
      <section className="surface-light py-20 sm:py-28" id="give">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="display text-[length:var(--text-display-md)]">General contribution</h2>
            <p className="mt-6 whitespace-pre-line text-weave/75">{s?.paymentInstructions}</p>
            <ol className="mt-8 space-y-3 text-sm">
              {["Pay through your bank, Telebirr or CBE Birr.", "Keep the transaction reference.", "Submit it here with a photo of the receipt if you have one.", "Finance staff verify it and you're acknowledged."].map((t, i) => (
                <li key={t} className="flex gap-3"><span className="font-mono text-sky-deep">{String(i + 1).padStart(2, "0")}</span>{t}</li>
              ))}
            </ol>
          </div>
          <div className="lg:col-span-7 lg:col-start-6"><DonationForm /></div>
        </Container>
      </section>
      {past.length > 0 && (
        <section className="bg-ink py-20 text-chalk">
          <Container>
            <h2 className="display text-4xl">Completed campaigns</h2>
            <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
              {past.map((c) => (
                <li key={c.id}><Link href={`/support/${c.slug}`} className="flex justify-between gap-4 py-4 hover:text-yellow"><span className="display text-2xl">{c.title}</span><span className="font-mono text-sm text-chalk/60">{c.raised.toLocaleString("en-US")} ETB</span></Link></li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
