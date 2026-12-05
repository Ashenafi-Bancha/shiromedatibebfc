import Image from "next/image";
import Link from "next/link";
import { getSettings } from "@/server/queries";
import { MOTTO_AM, MOTTO_EN, NAV, NAV_SECONDARY } from "@/lib/site";
import { Container } from "@/components/ui/primitives";
import { Marquee } from "@/components/ui/motion";
import { ButtonLink } from "@/components/ui/Button";
import { Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { SOCIAL_ICONS, type SocialKey } from "@/lib/social-icons";
import { getT } from "@/i18n/server";

export async function Footer() {
  const [s, { t, lang }] = await Promise.all([getSettings(), getT()]);
  // Every network is shown; it becomes a live link once its URL is set in Admin → Settings.
  // TODO: confirm with client — the official social media links.
  const socials: { key: SocialKey; href?: string | null }[] = [
    { key: "facebook", href: s?.facebook },
    { key: "tiktok", href: s?.tiktok },
    { key: "telegram", href: s?.telegram },
    { key: "instagram", href: s?.instagram },
    { key: "youtube", href: s?.youtube },
    { key: "x", href: s?.x },
  ];
  const contacts = [
    {
      icon: MapPin,
      label: t("Location"),
      // TODO: confirm with client — full street address / training ground.
      value: t(s?.address ?? "Shiromeda, Addis Ababa, Ethiopia"),
      href: null as string | null,
    },
    { icon: Phone, label: t("Phone"), value: s?.phone ?? t("To be announced"), href: s?.phone ? `tel:${s.phone.replace(/\s/g, "")}` : null },
    { icon: Mail, label: t("Email"), value: s?.email ?? t("To be announced"), href: s?.email ? `mailto:${s.email}` : null },
    { icon: MessageSquare, label: t("Message"), value: t("Send us a message"), href: "/contact" },
  ];

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-ink text-chalk">
      <div className="tibeb-border" aria-hidden />
      <div className="border-b border-white/10 py-8">
        <Marquee>
          {[t("Developing talent"), t("Building futures"), t("Inspiring football"), t("Since 2004 E.C."), lang === "am" ? "Shiromeda Tibeb FC" : "ሽሮሜዳ ጥበብ"].map((w) => (
            <span key={w} className="display flex items-center gap-10 px-5 text-[clamp(1.6rem,5.6vw,4.75rem)] text-chalk/90">
              {w}
              <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
                <path d="M14 1 27 14 14 27 1 14Z" fill="none" stroke="#FCEE2E" strokeWidth="3" />
              </svg>
            </span>
          ))}
        </Marquee>
      </div>
      <Container className="grid gap-14 py-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-4">
            <Image src="/images/crest.webp" alt={t("Shiromeda Tibeb FC crest")} width={72} height={72} />
            <div>
              <p className="display text-3xl">{s?.clubName ?? "Shiromeda Tibeb FC"}</p>
              <p className="ethiopic text-chalk/60">{s?.clubNameAmharic ?? "ሽሮሜዳ ጥበብ እግር ኳስ ክለብ"}</p>
            </div>
          </div>
          <p className="mt-6 max-w-md text-chalk/60">{t("Founded {year}. A club and academy for Shiromeda and for Addis Ababa, from U7 to the Main Team.", { year: t(s?.foundedLabel ?? "2004 E.C.") })}</p>
          {(s ? s.mottoAmharic : MOTTO_AM) && (
            <blockquote className="mt-6 max-w-md border-l-2 border-yellow pl-4">
              <p lang="am" className="ethiopic text-base leading-relaxed text-chalk/85">{s ? s.mottoAmharic : MOTTO_AM}</p>
              {lang === "en" && (s ? s.motto : MOTTO_EN) && <p className="mt-2 text-sm italic text-chalk/55">{s ? s.motto : MOTTO_EN}</p>}
            </blockquote>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/membership">{t("Become a member")}</ButtonLink>
            <ButtonLink href="/sponsorship" variant="outline">
              {t("Partner with us")}
            </ButtonLink>
          </div>
        </div>
        <nav aria-label="Footer" className="grid gap-10 sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
          <div>
            <p className="eyebrow mb-5 text-chalk/50">{t("Club")}</p>
            <ul className="space-y-3">
              {NAV.map((l) => (
                <li key={l.href}>
                  <Link className="link-underline text-chalk/80 hover:text-chalk" href={l.href}>
                    {t(l.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-5 text-chalk/50">{t("Get involved")}</p>
            <ul className="space-y-3">
              {[{ href: "/membership", label: "Membership" }, ...NAV_SECONDARY, { href: "/account", label: "Member portal" }].map((l) => (
                <li key={l.href}>
                  <Link className="link-underline text-chalk/80 hover:text-chalk" href={l.href}>
                    {t(l.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </Container>
      <section aria-labelledby="footer-contact" className="border-t border-white/10">
        <Container className="py-14">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="eyebrow text-yellow">{t("Get in touch")}</p>
              <h2 id="footer-contact" className="display mt-3 text-[length:var(--text-display-sm)]">{t("Contact the club")}</h2>
            </div>
            <div>
              <p className="eyebrow mb-3 text-chalk/50">{t("Follow us")}</p>
              <ul className="flex flex-wrap gap-2.5">
                {socials.map(({ key, href }) => {
                  const icon = SOCIAL_ICONS[key];
                  const svg = (
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
                      <path d={icon.path} />
                    </svg>
                  );
                  return (
                    <li key={key}>
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t("Shiromeda Tibeb FC on {network}", { network: icon.title })}
                          className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-chalk/80 transition-all duration-300 hover:-translate-y-0.5 hover:border-yellow hover:bg-yellow hover:text-ink hover:shadow-[0_8px_24px_-8px_rgba(252,238,46,0.6)] focus-visible:border-yellow focus-visible:bg-yellow focus-visible:text-ink"
                        >
                          {svg}
                        </a>
                      ) : (
                        <span
                          title={t("{network} — coming soon", { network: icon.title })}
                          aria-label={t("{network} — coming soon", { network: icon.title })}
                          className="grid h-11 w-11 cursor-default place-items-center rounded-full border border-white/10 text-chalk/35 transition-colors duration-300 hover:border-yellow/60 hover:text-yellow"
                        >
                          {svg}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
          <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {contacts.map(({ icon: Icon, label, value, href }) => {
              const inner = (
                <>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/5 text-yellow transition-colors duration-300 group-hover:bg-yellow group-hover:text-ink">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="eyebrow block text-chalk/45">{label}</span>
                    <span className={`mt-1 block break-words ${href ? "text-chalk" : "text-chalk/70"}`}>{value}</span>
                  </span>
                </>
              );
              const cls = "group flex h-full items-center gap-4 rounded-[var(--radius-card)] border border-white/10 bg-white/[0.02] p-5 transition-colors duration-300";
              return (
                <li key={label}>
                  {href ? (
                    href.startsWith("/") ? (
                      <Link href={href} className={`${cls} hover:border-yellow/60`}>{inner}</Link>
                    ) : (
                      <a href={href} className={`${cls} hover:border-yellow/60`}>{inner}</a>
                    )
                  ) : (
                    <div className={cls}>{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </Container>
      </section>
      <Container className="flex flex-col justify-between gap-3 border-t border-white/10 py-6 text-xs text-chalk/45 sm:flex-row">
        <p>{t("© {year} Shiromeda Tibeb FC. All rights reserved.", { year: new Date().getFullYear() })}</p>
        <p className="flex gap-5">
          <Link href="/privacy" className="hover:text-chalk">
            {t("Privacy & terms")}
          </Link>
          <Link href="/verify" className="hover:text-chalk">
            {t("Verify a membership")}
          </Link>
          <Link href="/admin" className="hover:text-chalk">
            {t("Staff sign-in")}
          </Link>
        </p>
      </Container>
    </footer>
  );
}
