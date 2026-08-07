import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Check, ChevronLeft, Clock, CreditCard } from "lucide-react";
import { getServiceById, getServices } from "@/lib/services";
import JsonLd from "@/components/json-ld";
import { breadcrumbSchema, serviceSchema } from "@/lib/seo";

export const revalidate = 3600;

type Params = Promise<{ id: string }>;

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((service) => ({ id: service.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const service = await getServiceById(id);

  if (!service) {
    return { title: "الخدمة غير موجودة", robots: { index: false, follow: true } };
  }

  return {
    title: service.title,
    description: service.description,
    alternates: { canonical: `/services/${service.id}` },
    openGraph: {
      title: `${service.title} | مركز منال الجمال`,
      description: service.description,
      url: `/services/${service.id}`,
      type: "website",
      images: [{ url: service.image_url || "/images/services/cleaning.png" }],
    },
  };
}

export default async function ServicePage({ params }: { params: Params }) {
  const { id } = await params;
  const service = await getServiceById(id);

  if (!service) notFound();

  const features = service.features ?? [];
  const others = (await getServices()).filter((s) => s.id !== service.id).slice(0, 3);

  return (
    <>
      <JsonLd
        data={[
          serviceSchema(service),
          breadcrumbSchema([
            { name: "الرئيسية", path: "/" },
            { name: "خدماتنا", path: "/services" },
            { name: service.title, path: `/services/${service.id}` },
          ]),
        ]}
      />

      <div className="shell pt-8">
        <nav aria-label="مسار التنقل" className="mb-8 flex items-center gap-1.5 text-xs text-faint">
          <Link href="/" className="hover:text-brand">
            الرئيسية
          </Link>
          <ChevronLeft size={13} aria-hidden />
          <Link href="/services" className="hover:text-brand">
            خدماتنا
          </Link>
        </nav>
      </div>

      <article className="shell grid gap-12 pb-12 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-raised lg:sticky lg:top-28">
          <Image
            src={service.image_url || "/images/services/cleaning.png"}
            alt={service.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>

        <div>
          <p className="eyebrow mb-3">{service.category}</p>
          <h1 className="text-display">{service.title}</h1>
          <p className="mt-6 text-lede text-muted">{service.description}</p>

          <dl className="mt-8 grid grid-cols-2 gap-4">
            <div className="card p-5">
              <dt className="flex items-center gap-1.5 text-xs text-faint">
                <CreditCard size={13} />
                السعر
              </dt>
              <dd className="mt-1.5 font-display text-2xl font-bold">
                {service.price}
                <span className="mr-1 text-sm font-medium text-faint">د.ل</span>
              </dd>
            </div>
            <div className="card p-5">
              <dt className="flex items-center gap-1.5 text-xs text-faint">
                <Clock size={13} />
                المدة
              </dt>
              <dd className="mt-1.5 font-display text-2xl font-bold">{service.duration}</dd>
            </div>
          </dl>

          {service.long_description && (
            <div className="mt-10">
              <h2 className="text-title">عن الجلسة</h2>
              <p className="mt-4 leading-relaxed text-muted">{service.long_description}</p>
            </div>
          )}

          {features.length > 0 && (
            <div className="mt-10">
              <h2 className="text-title">ماذا تشمل؟</h2>
              <ul className="mt-4 space-y-3">
                {features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-soft">
                      <Check size={12} className="text-brand-strong" />
                    </span>
                    <span className="text-muted">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-10 flex flex-wrap gap-3">
            <Link href={`/booking?service=${service.id}`} className="btn-brand">
              احجزي هذه الجلسة
            </Link>
            <a
              href="https://wa.me/218924275555"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost"
            >
              استفسري عبر واتساب
            </a>
          </div>
        </div>
      </article>

      {others.length > 0 && (
        <section className="shell mt-section" aria-labelledby="other-services">
          <h2 id="other-services" className="mb-8 text-headline">
            خدمات أخرى
          </h2>
          <div className="grid gap-7 sm:grid-cols-3">
            {others.map((other) => (
              <Link
                key={other.id}
                href={`/services/${other.id}`}
                className="card-interactive group overflow-hidden"
              >
                <div className="relative aspect-[16/10] bg-raised">
                  <Image
                    src={other.image_url || "/images/services/cleaning.png"}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-smooth group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-base font-bold">{other.title}</h3>
                  <p className="clamp-2 mt-2 text-sm text-muted">{other.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
