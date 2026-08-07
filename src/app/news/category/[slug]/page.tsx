import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getArticles } from "@/lib/articles";
import { ARTICLE_CATEGORIES, categoryLabel } from "@/data/articles";
import ArticleCard from "@/components/article-card";
import JsonLd from "@/components/json-ld";
import { breadcrumbSchema, itemListSchema } from "@/lib/seo";

export const revalidate = 600;

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return ARTICLE_CATEGORIES.map((c) => ({ slug: c.slug }));
}

const DESCRIPTIONS: Record<string, string> = {
  skincare: "مقالات العناية بالبشرة: الروتين اليومي، الترطيب، الحماية من الشمس، والبشرة الحساسة.",
  makeup: "أخبار مستحضرات التجميل: القاعدة، التغطية، والاتجاهات الحديثة في المكياج.",
  ingredients: "دليل المكونات الفعّالة: النياسيناميد، الريتينول، الأحماض، وكيفية الجمع بينها بأمان.",
  reviews: "مراجعات عملية للمنتجات والجلسات المهنية من داخل مركز منال الجمال.",
  treatments: "تقنيات وعلاجات البشرة: الليزر، التقشير، البلازما، والعناية بعد الجلسات.",
  trends: "اتجاهات وأخبار قطاع التجميل والعناية بالبشرة، وقراءة ملصقات المنتجات.",
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const category = ARTICLE_CATEGORIES.find((c) => c.slug === slug);

  if (!category) {
    return { title: "القسم غير موجود", robots: { index: false, follow: true } };
  }

  const description = DESCRIPTIONS[slug] ?? `مقالات قسم ${category.label}.`;

  return {
    title: category.label,
    description,
    alternates: { canonical: `/news/category/${slug}` },
    openGraph: {
      title: `${category.label} | مركز منال الجمال`,
      description,
      url: `/news/category/${slug}`,
      type: "website",
    },
  };
}

export default async function CategoryPage({ params }: { params: Params }) {
  const { slug } = await params;
  const category = ARTICLE_CATEGORIES.find((c) => c.slug === slug);

  if (!category) notFound();

  const articles = await getArticles({ category: slug });
  const description = DESCRIPTIONS[slug] ?? "";

  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "الرئيسية", path: "/" },
            { name: "الأخبار", path: "/news" },
            { name: category.label, path: `/news/category/${slug}` },
          ]),
          itemListSchema(articles, `مقالات ${category.label}`),
        ]}
      />

      <div className="shell py-12 md:py-16">
        <nav aria-label="مسار التنقل" className="mb-8 flex items-center gap-1.5 text-xs text-faint">
          <Link href="/" className="hover:text-brand">
            الرئيسية
          </Link>
          <ChevronLeft size={13} aria-hidden />
          <Link href="/news" className="hover:text-brand">
            الأخبار
          </Link>
        </nav>

        <header className="mb-12 max-w-3xl">
          <p className="eyebrow mb-3">قسم</p>
          <h1 className="text-display">{category.label}</h1>
          {description && <p className="mt-5 text-lede text-muted">{description}</p>}
          <p className="mt-4 text-sm text-faint">{articles.length} مقالاً في هذا القسم</p>
        </header>

        {articles.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-muted">لا توجد مقالات في هذا القسم بعد.</p>
            <Link href="/news" className="btn-ghost mt-6">
              تصفّحي كل الأخبار
            </Link>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, index) => (
              <ArticleCard key={article.slug} article={article} priority={index < 3} />
            ))}
          </div>
        )}

        <section className="mt-section">
          <h2 className="mb-5 text-title">أقسام أخرى</h2>
          <div className="flex flex-wrap gap-2">
            {ARTICLE_CATEGORIES.filter((c) => c.slug !== slug).map((c) => (
              <Link key={c.slug} href={`/news/category/${c.slug}`} className="chip">
                {categoryLabel(c.slug)}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
