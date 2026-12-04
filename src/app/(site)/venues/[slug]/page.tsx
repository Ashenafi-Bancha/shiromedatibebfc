import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import { getVenue } from "@/server/queries";
import { Container, EmptyState, PageHero } from "@/components/ui/primitives";
import { MatchRow } from "@/components/ui/cards";
import { ButtonLink } from "@/components/ui/Button";
import { getT } from "@/i18n/server";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const v = await getVenue((await params).slug);
  return v ? { title: v.name, description: v.description || `Shiromeda Tibeb FC matches at ${v.name}.`, alternates: { canonical: `/venues/${v.slug}` } } : { title: "Venue not found" };
}

export default async function VenuePage({ params }: { params: Promise<{ slug: string }> }) {
  const v = await getVenue((await params).slug);
  if (!v) notFound();
  const { t } = await getT();
  return (
    <>
      <PageHero eyebrow={t("Venue")} title={v.name} lead={v.description || undefined}>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          {v.location && <p className="flex items-center gap-2 text-chalk/70"><MapPin className="h-4 w-4" aria-hidden /> {v.location}</p>}
          {v.mapUrl && <ButtonLink href={v.mapUrl} target="_blank" rel="noopener noreferrer" variant="outline" className="text-chalk" arrow>{t("Open in maps")}</ButtonLink>}
        </div>
      </PageHero>
      {v.photoUrl && (
        <div className="relative mx-auto aspect-[21/9] max-w-[1800px] overflow-hidden">
          <Image src={v.photoUrl} alt={v.name} fill sizes="100vw" className="object-cover" />
        </div>
      )}
      <section className="bg-ink py-20 text-chalk">
        <Container>
          <h2 className="eyebrow mb-2 text-yellow">{t("Matches at this venue")}</h2>
          {v.matches.length ? v.matches.map((m) => <MatchRow key={m.slug} m={m} />) : <EmptyState title={t("No matches listed here yet")} />}
        </Container>
      </section>
    </>
  );
}
