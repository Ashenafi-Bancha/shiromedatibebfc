import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { whatsappLink } from "@/lib/site";
import { getSettings, getVenues } from "@/server/queries";
import { Container, PageHero } from "@/components/ui/primitives";
import { ContactForm } from "@/components/sections/forms";
import { getT } from "@/i18n/server";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Shiromeda Tibeb FC about player registration, partnerships, media or anything else.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const [{ topic }, s, venues] = await Promise.all([searchParams, getSettings(), getVenues()]);
  const { t } = await getT();
  const socials = [
    ["Facebook", s?.facebook],
    ["Instagram", s?.instagram],
    ["TikTok", s?.tiktok],
    ["YouTube", s?.youtube],
    ["Telegram", s?.telegram],
    ["X", s?.x],
  ].filter(([, v]) => v) as [string, string][];
  return (
    <>
      <PageHero eyebrow={t("Contact")} title={t("Talk to the club")} lead={t("Player registration, partnerships, press or a question from a parent: send a message and the right person will answer.")} />
      <section className="surface-light py-16 sm:py-24">
        <Container className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ContactForm topic={topic} />
          </div>
          <aside className="space-y-10 lg:col-span-4 lg:col-start-9">
            <ul className="space-y-5">
              {s?.address && <li className="flex gap-3"><MapPin className="mt-1 h-5 w-5 text-sky-deep" aria-hidden />{t(s.address)}</li>}
              {s?.phone && <li className="flex gap-3"><Phone className="mt-1 h-5 w-5 text-sky-deep" aria-hidden /><a className="link-underline" href={`tel:${s.phone.replace(/\s/g, "")}`}>{s.phone}</a></li>}
              {whatsappLink(s?.phone) && <li className="flex gap-3"><MessageCircle className="mt-1 h-5 w-5 text-sky-deep" aria-hidden /><a className="link-underline" href={whatsappLink(s?.phone)!} target="_blank" rel="noopener noreferrer">{t("WhatsApp: {phone}", { phone: s!.phone! })}</a></li>}
              {s?.email && <li className="flex gap-3"><Mail className="mt-1 h-5 w-5 text-sky-deep" aria-hidden /><a className="link-underline" href={`mailto:${s.email}`}>{s.email}</a></li>}
            </ul>
            {socials.length > 0 && (
              <div>
                <h2 className="eyebrow mb-3">{t("Follow the club")}</h2>
                <ul className="flex flex-wrap gap-2">
                  {socials.map(([k, v]) => (
                    <li key={k}><a href={v} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full border border-weave/20 px-4 py-2 text-sm hover:border-weave">{k}</a></li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <h2 className="eyebrow mb-3">{t("Match venues")}</h2>
              <ul className="space-y-2">
                {venues.map((v) => (
                  <li key={v.id}>{v.mapUrl ? <a href={v.mapUrl} target="_blank" rel="noopener noreferrer" className="link-underline">{v.name}</a> : v.name}</li>
                ))}
              </ul>
            </div>
          </aside>
        </Container>
      </section>
    </>
  );
}
