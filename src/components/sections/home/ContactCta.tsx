import Link from "next/link";
import { Container } from "@/components/ui/primitives";
import { SplitReveal, FadeIn } from "@/components/ui/motion";
import { ButtonLink } from "@/components/ui/Button";
import { getT } from "@/i18n/server";

type S = { email: string | null; phone: string | null; address: string | null } | null;

export async function ContactCta({ s }: { s: S }) {
  const { t } = await getT();
  return (
    <section aria-label={t("Contact")} className="relative overflow-hidden bg-sky py-24 text-ink sm:py-32">
      <div className="tibeb-field pointer-events-none absolute inset-0 text-ink/[0.07]" aria-hidden />
      <Container className="relative grid gap-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="eyebrow mb-6">{t("Get in touch")}</p>
          <SplitReveal as="h2" text={t("Come to Shiromeda. Play. Watch. Belong.")} className="display text-[length:var(--text-display-lg)]" />
        </div>
        <FadeIn className="space-y-4 lg:col-span-4">
          {s?.address && <p className="text-lg">{t(s.address)}</p>}
          {s?.phone && (
            <p>
              <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="link-underline display text-3xl">
                {s.phone}
              </a>
            </p>
          )}
          {s?.email && (
            <p>
              <a href={`mailto:${s.email}`} className="link-underline text-lg">
                {s.email}
              </a>
            </p>
          )}
          <div className="flex flex-wrap gap-3 pt-2">
            <ButtonLink href="/contact" variant="dark" arrow>
              {t("Contact the club")}
            </ButtonLink>
            <Link href="/contact?topic=player-registration" className="link-underline self-center text-sm font-semibold uppercase tracking-[0.1em]">
              {t("Player registration")} →
            </Link>
          </div>
        </FadeIn>
      </Container>
    </section>
  );
}
