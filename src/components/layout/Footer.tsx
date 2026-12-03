import Image from "next/image";
import Link from "next/link";
import { getSettings } from "@/server/queries";
import { NAV, NAV_SECONDARY } from "@/lib/site";
import { Container } from "@/components/ui/primitives";
import { Marquee } from "@/components/ui/motion";
import { ButtonLink } from "@/components/ui/Button";

export async function Footer() {
  const s = await getSettings();
  const socials = [
    { label: "Facebook", href: s?.facebook },
    { label: "Instagram", href: s?.instagram },
    { label: "TikTok", href: s?.tiktok },
    { label: "YouTube", href: s?.youtube },
    { label: "Telegram", href: s?.telegram },
    { label: "X", href: s?.x },
  ].filter((x): x is { label: string; href: string } => !!x.href);

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-ink text-chalk">
      <div className="tibeb-border" aria-hidden />
      <div className="border-b border-white/10 py-8">
        <Marquee>
          {["Developing talent", "Building futures", "Inspiring football", "Since 2004 E.C.", "ሽሮሜዳ ጥበብ"].map((w) => (
            <span key={w} className="display flex items-center gap-10 px-5 text-[clamp(2.5rem,7vw,6rem)] text-chalk/90">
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
            <Image src="/images/crest.webp" alt="Shiromeda Tibeb FC crest" width={72} height={72} />
            <div>
              <p className="display text-3xl">{s?.clubName ?? "Shiromeda Tibeb FC"}</p>
              <p className="ethiopic text-chalk/60">{s?.clubNameAmharic ?? "ሽሮሜዳ ጥበብ እግር ኳስ ክለብ"}</p>
            </div>
          </div>
          <p className="mt-6 max-w-md text-chalk/60">Founded {s?.foundedLabel ?? "2004 E.C."}. A club and academy for Shiromeda and for Addis Ababa, from U7 to the Main Team.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/membership">Become a member</ButtonLink>
            <ButtonLink href="/sponsorship" variant="outline">
              Partner with us
            </ButtonLink>
          </div>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7">
          <div>
            <p className="eyebrow mb-5 text-chalk/50">Club</p>
            <ul className="space-y-3">
              {NAV.map((l) => (
                <li key={l.href}>
                  <Link className="link-underline text-chalk/80 hover:text-chalk" href={l.href}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-5 text-chalk/50">Get involved</p>
            <ul className="space-y-3">
              {[{ href: "/membership", label: "Membership" }, ...NAV_SECONDARY, { href: "/account", label: "Member portal" }].map((l) => (
                <li key={l.href}>
                  <Link className="link-underline text-chalk/80 hover:text-chalk" href={l.href}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <p className="eyebrow mb-5 text-chalk/50">Contact</p>
            <address className="space-y-3 not-italic text-chalk/80">
              {s?.address && <p>{s.address}</p>}
              {s?.phone && (
                <p>
                  <a className="link-underline" href={`tel:${s.phone.replace(/\s/g, "")}`}>
                    {s.phone}
                  </a>
                </p>
              )}
              {s?.email && (
                <p>
                  <a className="link-underline" href={`mailto:${s.email}`}>
                    {s.email}
                  </a>
                </p>
              )}
              <p>
                <Link className="link-underline" href="/contact">
                  Send a message
                </Link>
              </p>
            </address>
            {socials.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2">
                {socials.map((x) => (
                  <li key={x.label}>
                    <a href={x.href} target="_blank" rel="noopener noreferrer" className="link-underline text-sm uppercase tracking-[0.12em] text-chalk/70 hover:text-yellow">
                      {x.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </nav>
      </Container>
      <Container className="flex flex-col justify-between gap-3 border-t border-white/10 py-6 text-xs text-chalk/45 sm:flex-row">
        <p>© {new Date().getFullYear()} Shiromeda Tibeb FC. All rights reserved.</p>
        <p className="flex gap-5">
          <Link href="/verify" className="hover:text-chalk">
            Verify a membership
          </Link>
          <Link href="/admin" className="hover:text-chalk">
            Staff sign-in
          </Link>
        </p>
      </Container>
    </footer>
  );
}
