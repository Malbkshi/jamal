import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Sparkles } from "lucide-react";
import { getArticles } from "@/lib/articles";
import { services } from "@/data/services";
import ArticleCard from "@/components/article-card";
import ServiceCard from "@/components/service-card";
import Testimonials from "@/components/testimonials";
import JsonLd from "@/components/json-ld";
import { faqSchema, organizationSchema, websiteSchema } from "@/lib/seo";

export const revalidate = 600;

export const metadata: Metadata = {
  title: "مركز منال الجمال — أخبار التجميل والعناية بالبشرة",
  description:
    "مجلة ومركز متخصص في العناية بالبشرة وإزالة الشعر في طرابلس. آخر أخبار مستحضرات التجميل، مراجعات المنتجات، وحجز المواعيد أونلاين.",
  alternates: { canonical: "/" },
};

const FAQ = [
  {
    question: "ما الخدمات التي يقدّمها مركز منال الجمال؟",
    answer:
      "يقدّم المركز خدمات العناية بالبشرة والتنظيف العميق، إزالة الشعر بالليزر، علاجات البلازما، جلسات مكافحة الشيخوخة، وجلسات Esthemax المهنية.",
  },
  {
    question: "كيف يمكنني حجز موعد؟",
    answer:
      "يمكنك الحجز مباشرة عبر صفحة الحجز في الموقع باختيار الخدمة والتاريخ والوقت، أو التواصل عبر واتساب على الرقم ‎+218924275555.",
  },
  {
    question: "أين يقع المركز؟",
    answer: "يقع مركز منال الجمال في مدينة طرابلس، ليبيا، ويمكن الوصول إليه عبر خرائط جوجل من صفحة اتصلي بنا.",
  },
  {
    question: "كم جلسة أحتاج لإزالة الشعر بالليزر؟",
    answer:
      "يختلف العدد بحسب المنطقة ونوع الشعر ودورة نموه، ويُحدَّد بدقة بعد جلسة تقييم في المركز. تظهر النتائج تدريجياً عبر عدة جلسات متباعدة.",
  },
];

export default async function HomePage() {
  const latest = await getArticles({ limit: 4 });
  const [lead, ...rest] = latest;
  const featuredServices = services.slice(0, 6);

  return (
    <>
      <JsonLd data={[organizationSchema(), websiteSchema(), faqSchema(FAQ)]} />

      {/* Hero */}
      <section className="grain relative overflow-hidden border-b border-line">
        <div className="shell relative py-16 md:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
            <div className="animate-fade-up">
              <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-muted">
                <Sparkles size={13} className="text-brand" />
                مجلة ومركز متخصص — طرابلس، ليبيا
              </span>

              <h1 className="text-display-lg">
                علمٌ في العناية،
                <span className="block text-brand">وهدوءٌ في النتيجة.</span>
              </h1>

              <p className="mt-7 max-w-xl text-lede text-muted">
                أخبار مستحضرات التجميل ومراجعات المنتجات وإرشادات العناية بالبشرة — إلى جانب
                جلسات مهنية داخل المركز بأحدث التقنيات.
              </p>

              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/news" className="btn-primary">
                  اقرئي آخر الأخبار
                  <ArrowLeft size={16} />
                </Link>
                <Link href="/booking" className="btn-ghost">
                  احجزي موعدك
                </Link>
              </div>

              <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-line pt-8">
                <div>
                  <dt className="text-xs text-faint">أقسام المجلة</dt>
                  <dd className="mt-1 font-display text-2xl font-bold">6</dd>
                </div>
                <div>
                  <dt className="text-xs text-faint">خدمات المركز</dt>
                  <dd className="mt-1 font-display text-2xl font-bold">{services.length}</dd>
                </div>
                <div>
                  <dt className="text-xs text-faint">الحجز أونلاين</dt>
                  <dd className="mt-1 font-display text-2xl font-bold">24/7</dd>
                </div>
              </dl>
            </div>

            <div className="relative">
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-raised shadow-lift">
                <Image
                  src="/images/hero/hero1.png"
                  alt="جلسة عناية بالبشرة في مركز منال الجمال"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover"
                />
              </div>
              <div className="absolute -bottom-6 right-6 hidden w-52 rounded-2xl border border-line bg-surface p-5 shadow-lift sm:block">
                <p className="text-xs text-faint">جلسة تقييم</p>
                <p className="mt-1 font-display text-lg font-bold leading-snug">
                  نحدّد نوع بشرتك أولاً
                </p>
                <Link href="/booking" className="mt-3 inline-flex text-sm font-semibold text-brand">
                  ابدئي الآن ←
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest from the magazine */}
      <section className="shell py-section" aria-labelledby="latest-heading">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-3">من المجلة</p>
            <h2 id="latest-heading" className="text-headline">
              أحدث أخبار التجميل والعناية
            </h2>
          </div>
          <Link href="/news" className="btn-ghost text-sm">
            كل الأخبار
            <ArrowLeft size={15} />
          </Link>
        </div>

        {lead && (
          <div className="grid gap-7 lg:grid-cols-[1.4fr_1fr]">
            <ArticleCard article={lead} variant="feature" as="h3" />
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-1">
              {rest.slice(0, 2).map((article) => (
                <ArticleCard key={article.slug} article={article} variant="compact" as="h3" />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Services */}
      <section className="border-y border-line bg-surface py-section" aria-labelledby="services-heading">
        <div className="shell">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-3">داخل المركز</p>
              <h2 id="services-heading" className="text-headline">
                خدماتنا
              </h2>
              <p className="mt-4 max-w-xl text-muted">
                جلسات مهنية بإشراف متخصصات، بدءاً من التقييم وحتى المتابعة بعد الجلسة.
              </p>
            </div>
            <Link href="/services" className="btn-ghost text-sm">
              كل الخدمات
              <ArrowLeft size={15} />
            </Link>
          </div>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service) => (
              <ServiceCard
                key={service.id}
                id={service.id}
                title={service.title}
                description={service.description}
                image_url={service.image_url}
                price={service.price}
                href={`/services/${service.id}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="shell py-section" aria-labelledby="testimonials-heading">
        <div className="mb-10">
          <p className="eyebrow mb-3">آراء العميلات</p>
          <h2 id="testimonials-heading" className="text-headline">
            ماذا يقلن عنّا
          </h2>
        </div>
        <Testimonials />
      </section>

      {/* FAQ — mirrors the FAQPage structured data above. */}
      <section className="border-t border-line bg-surface py-section" aria-labelledby="faq-heading">
        <div className="shell grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="eyebrow mb-3">أسئلة شائعة</p>
            <h2 id="faq-heading" className="text-headline">
              قبل أن تحجزي
            </h2>
            <p className="mt-5 text-muted">
              لم تجدي إجابتك؟ تواصلي معنا مباشرة عبر واتساب وسنردّ عليك.
            </p>
            <Link href="/contact" className="btn-ghost mt-6 text-sm">
              اتصلي بنا
            </Link>
          </div>

          <div className="divide-y divide-line">
            {FAQ.map((item) => (
              <details key={item.question} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold">
                  {item.question}
                  <span className="shrink-0 text-brand transition-transform duration-300 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="shell py-section">
        <div className="grain relative overflow-hidden rounded-3xl bg-ink px-8 py-16 text-center sm:px-16">
          <h2 className="mx-auto max-w-2xl text-headline !text-bg">
            ابدئي بجلسة تقييم، لا بمنتج جديد.
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-bg/70">
            نحدّد نوع بشرتك واحتياجها الفعلي، ثم نبني الروتين والجلسات على هذا الأساس.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link
              href="/booking"
              className="btn rounded-full bg-bg px-7 py-3.5 text-ink hover:-translate-y-0.5"
            >
              احجزي موعدك
            </Link>
            <a
              href="https://wa.me/218924275555"
              target="_blank"
              rel="noopener noreferrer"
              className="btn rounded-full border border-bg/25 px-7 py-3.5 text-bg hover:bg-bg/10"
            >
              تواصلي عبر واتساب
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
