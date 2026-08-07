import type { Metadata } from "next";
import Link from "next/link";
import { getArticles } from "@/lib/articles";
import { ARTICLE_CATEGORIES } from "@/data/articles";
import ArticleCard from "@/components/article-card";
import JsonLd from "@/components/json-ld";
import { breadcrumbSchema, itemListSchema } from "@/lib/seo";

export const revalidate = 600;

export const metadata: Metadata = {
  title: "أخبار التجميل والعناية بالبشرة",
  description:
    "آخر أخبار مستحضرات التجميل والعناية بالبشرة: مراجعات المنتجات، المكونات الفعالة، تقنيات العلاج، وإرشادات الروتين اليومي.",
  alternates: {
    canonical: "/news",
    types: { "application/rss+xml": "/news/rss.xml" },
  },
  openGraph: {
    title: "أخبار التجميل والعناية بالبشرة | مركز منال الجمال",
    description: "مراجعات ومقالات ودلائل عملية في العناية بالبشرة ومستحضرات التجميل.",
    url: "/news",
    type: "website",
  },
};

export default async function NewsIndexPage() {
  const articles = await getArticles();
  const [lead, ...rest] = articles;
  const secondary = rest.slice(0, 2);
  const grid = rest.slice(2, 11);
  const latest = rest.slice(0, 5);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "الرئيسية", path: "/" },
            { name: "الأخبار", path: "/news" },
          ]),
          itemListSchema(articles.slice(0, 12), "أحدث أخبار التجميل والعناية بالبشرة"),
        ]}
      />

      <div className="shell py-12 md:py-16">
        <header className="mb-10 max-w-3xl">
          <p className="eyebrow mb-3">المجلة</p>
          <h1 className="text-display">أخبار التجميل والعناية بالبشرة</h1>
          <p className="mt-5 text-lede text-muted">
            مراجعات المنتجات، المكونات الفعّالة، وتقنيات العلاج — مكتوبة بلغة عملية من داخل
            المركز.
          </p>
        </header>

        {lead && (
          <section className="mb-14 grid gap-6 lg:grid-cols-[1.6fr_1fr]" aria-label="أبرز الأخبار">
            <ArticleCard article={lead} variant="feature" priority as="h2" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
              {secondary.map((article) => (
                <ArticleCard key={article.slug} article={article} variant="compact" />
              ))}
            </div>
          </section>
        )}

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <section aria-label="كل المقالات">
            <div className="mb-7 flex items-baseline justify-between">
              <h2 className="text-headline">أحدث المقالات</h2>
              <span className="text-sm text-faint">{articles.length} مقالاً</span>
            </div>
            <div className="grid gap-7 sm:grid-cols-2">
              {grid.map((article) => (
                <ArticleCard key={article.slug} article={article} as="h3" />
              ))}
            </div>
          </section>

          <aside className="space-y-10 lg:sticky lg:top-28 lg:self-start">
            <section>
              <h2 className="mb-4 text-title">تصفّحي حسب القسم</h2>
              <div className="flex flex-wrap gap-2">
                {ARTICLE_CATEGORIES.map((c) => (
                  <Link key={c.slug} href={`/news/category/${c.slug}`} className="chip">
                    {c.label}
                  </Link>
                ))}
              </div>
            </section>

            <section>
              <h2 className="mb-2 text-title">الأكثر حداثة</h2>
              <div className="divide-y divide-line">
                {latest.map((article) => (
                  <ArticleCard key={article.slug} article={article} variant="list" as="h3" />
                ))}
              </div>
            </section>

            <section className="card grain relative overflow-hidden p-7">
              <h2 className="text-title">استشارة قبل أي منتج جديد؟</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                احجزي جلسة تقييم في المركز لتحديد نوع بشرتك والروتين المناسب لها.
              </p>
              <Link href="/booking" className="btn-brand mt-6 w-full text-sm">
                احجزي موعدك
              </Link>
            </section>
          </aside>
        </div>
      </div>
    </>
  );
}
