import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle } from "@/server/queries";
import { Container } from "@/components/ui/primitives";
import { SplitReveal } from "@/components/ui/motion";
import { RichText } from "@/components/ui/RichText";
import { formatDate, SITE_URL } from "@/lib/site";
import { getT } from "@/i18n/server";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  if (!a) return { title: "Article not found" };
  return {
    title: a.seoTitle || a.title,
    description: a.seoDescription || a.excerpt,
    alternates: { canonical: `/news/${a.slug}` },
    openGraph: { type: "article", publishedTime: a.publishedAt?.toISOString(), images: a.coverUrl ? [a.coverUrl] : undefined, tags: a.tags },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  const { t, lang } = await getT();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: a.title,
    datePublished: a.publishedAt?.toISOString(),
    dateModified: a.updatedAt.toISOString(),
    image: a.coverUrl ? [`${SITE_URL}${a.coverUrl}`] : undefined,
    author: { "@type": "Organization", name: "Shiromeda Tibeb FC" },
    publisher: { "@type": "Organization", name: "Shiromeda Tibeb FC", logo: { "@type": "ImageObject", url: `${SITE_URL}/images/crest.png` } },
    mainEntityOfPage: `${SITE_URL}/news/${a.slug}`,
  };
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="bg-ink pb-12 pt-36 text-chalk sm:pt-44">
        <Container className="max-w-5xl">
          <p className="eyebrow flex flex-wrap gap-4 text-chalk/60">
            {a.category && <Link href={`/news?category=${a.category.slug}`} className="text-sky hover:text-chalk">{t(a.category.name)}</Link>}
            {a.publishedAt && <time dateTime={a.publishedAt.toISOString()}>{formatDate(a.publishedAt, { day: "numeric", month: "long", year: "numeric" }, lang)}</time>}
            {a.author && <span>{t("By {name}", { name: a.author.name })}</span>}
          </p>
          <SplitReveal as="h1" text={a.title} immediate className="display mt-6 text-[length:var(--text-display-md)]" />
          {a.excerpt && <p className="mt-6 text-xl text-chalk/75">{a.excerpt}</p>}
        </Container>
      </header>
      {a.coverUrl && (
        <div className="bg-ink">
          <Container className="max-w-6xl">
            <div className="relative aspect-[16/9] overflow-hidden rounded-[var(--radius-card)]">
              <Image src={a.coverUrl} alt="" fill priority sizes="(min-width:1280px) 1100px, 100vw" className="object-cover" />
            </div>
          </Container>
        </div>
      )}
      <div className="surface-light py-16 sm:py-24">
        <Container className="max-w-3xl">
          <RichText text={a.content} className="text-lg leading-relaxed text-weave/85" />
          {a.tags.length > 0 && (
            <ul className="mt-12 flex flex-wrap gap-2">
              {a.tags.map((tag) => <li key={tag} className="rounded-full border border-weave/20 px-3 py-1 text-xs">#{tag}</li>)}
            </ul>
          )}
          <Link href="/news" className="link-underline eyebrow mt-12 inline-block">← {t("All news")}</Link>
        </Container>
      </div>
    </article>
  );
}
