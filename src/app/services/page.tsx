import type { Metadata } from "next";
import Link from "next/link";
import { getServices } from "@/lib/services";
import ServiceCard from "@/components/service-card";
import JsonLd from "@/components/json-ld";
import { breadcrumbSchema, serviceSchema } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "خدماتنا",
  description:
    "خدمات مركز منال الجمال: العناية بالبشرة والتنظيف العميق، إزالة الشعر بالليزر، علاجات البلازما، مكافحة الشيخوخة، وجلسات Esthemax في طرابلس.",
  alternates: { canonical: "/services" },
  openGraph: {
    title: "خدماتنا | مركز منال الجمال",
    description: "جلسات مهنية للعناية بالبشرة وإزالة الشعر بأحدث التقنيات.",
    url: "/services",
    type: "website",
  },
};

export default async function ServicesPage() {
  const services = await getServices();

  const categories = Array.from(new Set(services.map((s) => s.category)));

  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "الرئيسية", path: "/" },
            { name: "خدماتنا", path: "/services" },
          ]),
          ...services.map((service) => serviceSchema(service)),
        ]}
      />

      <div className="shell py-12 md:py-16">
        <header className="mb-14 max-w-3xl">
          <p className="eyebrow mb-3">داخل المركز</p>
          <h1 className="text-display">خدماتنا</h1>
          <p className="mt-5 text-lede text-muted">
            جلسات مهنية بإشراف متخصصات، تبدأ دائماً بتقييم نوع بشرتك قبل تحديد البروتوكول
            المناسب.
          </p>
          <p className="mt-4 text-sm text-faint">
            {services.length} خدمة عبر {categories.length} أقسام
          </p>
        </header>

        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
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

        <section className="mt-section">
          <div className="grain relative overflow-hidden rounded-3xl bg-ink px-8 py-14 text-center sm:px-16">
            <h2 className="mx-auto max-w-xl text-headline !text-bg">
              غير متأكدة أي جلسة تناسبك؟
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-bg/70">
              احجزي جلسة تقييم ونحدّد معك الخطة المناسبة لنوع بشرتك.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/booking"
                className="btn rounded-full bg-bg px-7 py-3.5 text-ink hover:-translate-y-0.5"
              >
                احجزي موعدك
              </Link>
              <Link
                href="/news"
                className="btn rounded-full border border-bg/25 px-7 py-3.5 text-bg hover:bg-bg/10"
              >
                اقرئي المقالات أولاً
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
