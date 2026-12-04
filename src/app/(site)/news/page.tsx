import type { Metadata } from "next";
import Link from "next/link";
import { getNews, getNewsCategories } from "@/server/queries";
import { Container, EmptyState, PageHero } from "@/components/ui/primitives";
import { FadeIn } from "@/components/ui/motion";
import { NewsCard } from "@/components/ui/cards";
import { getT } from "@/i18n/server";

export const metadata: Metadata = {
  title: "News",
  description: "Club announcements, match reports, academy updates and community news from Shiromeda Tibeb FC.",
  alternates: { canonical: "/news" },
};

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const [news, cats] = await Promise.all([getNews({ take: 48, category }), getNewsCategories()]);
  const { t } = await getT();
  const [first, ...rest] = news;
  return (
    <>
      <PageHero eyebrow={t("News & updates")} title={t("From the club")} />
      <section className="surface-light py-16 sm:py-24">
        <Container>
          <nav aria-label={t("News categories")} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
            {[{ slug: "", name: "All" }, ...cats].map((c) => {
              const active = (c.slug || undefined) === category;
              return (
                <Link key={c.slug || "all"} href={c.slug ? `/news?category=${c.slug}` : "/news"} aria-current={active ? "page" : undefined}
                  className={`shrink-0 rounded-full border px-4 py-2 text-sm transition-colors ${active ? "border-weave bg-weave text-chalk" : "border-weave/20 hover:border-weave/60"}`}>
                  {t(c.name)}
                </Link>
              );
            })}
          </nav>
          {first ? (
            <>
              <FadeIn className="mt-14"><NewsCard a={first} big /></FadeIn>
              <div className="mt-20 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((a, i) => (
                  <FadeIn key={a.slug} delay={(i % 3) * 0.06}><NewsCard a={a} /></FadeIn>
                ))}
              </div>
            </>
          ) : (
            <EmptyState tone="light" className="mt-14" title={t("Nothing published yet")} body={t("News will appear here as soon as the club publishes it.")} />
          )}
        </Container>
      </section>
    </>
  );
}
