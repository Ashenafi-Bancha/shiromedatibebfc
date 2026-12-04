import type { Metadata } from "next";
import { getGalleries } from "@/server/queries";
import { Container, PageHero } from "@/components/ui/primitives";
import { CLUB_PHOTOS } from "@/lib/club-photos";
import { MediaWall } from "@/components/sections/MediaWall";
import { VideoEmbed } from "@/components/ui/VideoEmbed";
import { getT } from "@/i18n/server";

export const metadata: Metadata = {
  title: "Media",
  description: "Photos and videos from Shiromeda Tibeb FC matches, training, tournaments and club events.",
  alternates: { canonical: "/media" },
};
export const revalidate = 300;

export default async function MediaPage() {
  const [galleries, { t }] = await Promise.all([getGalleries(), getT()]);
  const videos = galleries.flatMap((g) => g.media.filter((m) => m.kind === "VIDEO").map((m) => ({ ...m, gallery: g.title })));
  const albums = galleries
    .map((g) => ({ title: g.title, description: g.description, photos: g.media.filter((m) => m.kind === "PHOTO").map((m) => ({ src: m.url, alt: m.alt || m.caption || g.title })) }))
    .filter((a) => a.photos.length);
  return (
    <>
      <PageHero eyebrow={t("Media")} title={t("Photos & highlights")} lead={t("Matchdays, training, tournaments and the community around the club.")} />
      <section className="bg-ink pb-24 text-chalk">
        <Container className="space-y-20">
          {albums.map((a) => (
            <div key={a.title}>
              <h2 className="display text-[length:var(--text-display-sm)]">{a.title}</h2>
              {a.description && <p className="mt-2 max-w-2xl text-chalk/65">{a.description}</p>}
              <MediaWall photos={a.photos} />
            </div>
          ))}
          {videos.length > 0 && (
            <div>
              <h2 className="display text-[length:var(--text-display-sm)]">{t("Video highlights")}</h2>
              <div className="mt-8 grid gap-6 md:grid-cols-2">
                {videos.map((v) => (
                  <figure key={v.id}>
                    <VideoEmbed url={v.url} title={v.caption || v.gallery} />
                    {v.caption && <figcaption className="mt-2 text-sm text-chalk/65">{v.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </div>
          )}
          <div>
            <h2 className="display text-[length:var(--text-display-sm)]">{t("Around the club")}</h2>
            <MediaWall photos={CLUB_PHOTOS.map((p) => ({ src: p.src, alt: t(p.alt) }))} />
          </div>
        </Container>
      </section>
    </>
  );
}
