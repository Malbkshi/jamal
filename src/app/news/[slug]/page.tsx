import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ChevronLeft, Clock } from "lucide-react";
import { getAllArticleSlugs, getArticleBySlug, getRelatedArticles } from "@/lib/articles";
import { categoryLabel } from "@/data/articles";
import ArticleBody, { stripMarkdown } from "@/components/article-body";
import ArticleCard from "@/components/article-card";
import ShareRow from "@/components/share-row";
import JsonLd from "@/components/json-ld";
import { absoluteUrl, articleSchema, breadcrumbSchema } from "@/lib/seo";
import { formatDate, isoDate } from "@/lib/format";

export const revalidate = 600;

type Params = Promise<{ slug: string }>;

/** Pre-render every known article so crawlers get static HTML. */
export async function generateStaticParams() {
  const slugs = await getAllArticleSlugs();
  return slugs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return { title: "المقال غير موجود", robots: { index: false, follow: true } };
  }

  const description = article.excerpt || stripMarkdown(article.body, 200);
  const url = `/news/${article.slug}`;

  return {
    title: article.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: article.title,
      description,
      url,
      publishedTime: article.published_at,
      modifiedTime: article.updated_at || article.published_at,
      section: categoryLabel(article.category),
      authors: [article.author],
      images: [{ url: absoluteUrl(article.cover_image), width: 1200, height: 630, alt: article.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description,
      images: [absoluteUrl(article.cover_image)],
    },
  };
}

export default async function ArticlePage({ params }: { params: Params }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) notFound();

  const related = await getRelatedArticles(article, 3);
  const url = absoluteUrl(`/news/${article.slug}`);

  return (
    <>
      <JsonLd
        data={[
          articleSchema(article),
          breadcrumbSchema([
            { name: "الرئيسية", path: "/" },
            { name: "الأخبار", path: "/news" },
            { name: categoryLabel(article.category), path: `/news/category/${article.category}` },
            { name: article.title, path: `/news/${article.slug}` },
          ]),
        ]}
      />

      <article>
        <div className="shell pt-8">
          <nav aria-label="مسار التنقل" className="mb-8 flex items-center gap-1.5 text-xs text-faint">
            <Link href="/" className="hover:text-brand">
              الرئيسية
            </Link>
            <ChevronLeft size={13} aria-hidden />
            <Link href="/news" className="hover:text-brand">
              الأخبار
            </Link>
            <ChevronLeft size={13} aria-hidden />
            <Link href={`/news/category/${article.category}`} className="hover:text-brand">
              {categoryLabel(article.category)}
            </Link>
          </nav>

          <header className="mx-auto max-w-3xl text-center">
            <Link href={`/news/category/${article.category}`} className="eyebrow">
              {categoryLabel(article.category)}
            </Link>
            <h1 className="mt-4 text-display">{article.title}</h1>
            <p className="mx-auto mt-6 max-w-2xl text-lede text-muted">{article.excerpt}</p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-faint">
              <span>{article.author}</span>
              <span aria-hidden>·</span>
              <time dateTime={isoDate(article.published_at)}>
                {formatDate(article.published_at)}
              </time>
              <span aria-hidden>·</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock size={14} />
                {article.read_minutes} دقائق قراءة
              </span>
            </div>
          </header>
        </div>

        <figure className="shell mt-10">
          <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-raised">
            <Image
              src={article.cover_image}
              alt={article.title}
              fill
              priority
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover"
            />
          </div>
        </figure>

        <div className="shell mt-12">
          <div className="mx-auto max-w-prose">
            <ArticleBody body={article.body} />

            <footer className="mt-14 border-t border-line pt-8">
              <ShareRow url={url} title={article.title} />
            </footer>

            <aside className="card grain relative mt-12 overflow-hidden p-8 text-center">
              <h2 className="text-title">تحتاجين رأياً متخصصاً؟</h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
                جلسة تقييم في المركز تحدّد نوع بشرتك والخطوات المناسبة لها قبل شراء أي منتج
                جديد.
              </p>
              <Link href="/booking" className="btn-brand mt-6">
                احجزي موعدك
              </Link>
            </aside>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="shell mt-section" aria-labelledby="related-heading">
          <h2 id="related-heading" className="mb-8 text-headline">
            اقرئي أيضاً
          </h2>
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ArticleCard key={item.slug} article={item} as="h3" />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
