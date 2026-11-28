import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, Clock, Sparkles, CalendarHeart, ArrowRight } from 'lucide-react';
import { services, getService, categories } from '@/data/services';
import ServiceCard from '@/components/service-card';
import { TIERS } from '@/lib/loyalty';

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return services.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getService((await params).id);
  return s ? { title: s.title, description: s.description } : {};
}

export default async function ServicePage({ params }: Props) {
  const service = getService((await params).id);
  if (!service) notFound();
  const others = services.filter((s) => s.id !== service.id).slice(0, 3);

  return (
    <>
      <section className="container pt-8">
        <Link href="/services" className="inline-flex items-center gap-1 text-sm font-semibold text-ink-soft hover:text-brand-700">
          <ArrowRight className="h-4 w-4" /> كل الخدمات
        </Link>
      </section>

      <section className="container grid gap-10 py-8 lg:grid-cols-[1.2fr_1fr] lg:py-12">
        <div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-[1.75rem] bg-blush shadow-soft">
            {service.image_url && (
              <Image src={service.image_url} alt={service.title} fill priority sizes="(max-width: 1024px) 100vw, 640px" className="object-cover" />
            )}
          </div>
          <h2 className="mt-10 text-2xl font-bold">عن الخدمة</h2>
          <p className="mt-3 text-lg leading-9 text-ink-soft">{service.long_description ?? service.description}</p>
          {service.features && (
            <>
              <h2 className="mt-10 text-2xl font-bold">ما الذي تتضمنه</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {service.features.map((f) => (
                  <li key={f} className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-soft">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                      <Check className="h-4 w-4" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="card p-7">
            <span className="chip bg-blush text-brand-700">{categories[service.category]}</span>
            <h1 className="mt-3 text-3xl font-bold md:text-4xl">{service.title}</h1>
            <p className="mt-3 leading-8 text-ink-soft">{service.description}</p>

            <dl className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-cream p-4">
                <dt className="text-xs text-ink-muted">السعر يبدأ من</dt>
                <dd className="mt-1 text-2xl font-bold">
                  {service.price} <span className="text-sm font-medium text-ink-muted">د.ل</span>
                </dd>
              </div>
              <div className="rounded-xl bg-cream p-4">
                <dt className="text-xs text-ink-muted">المدة</dt>
                <dd className="mt-1 flex items-center gap-1.5 text-lg font-bold">
                  <Clock className="h-4 w-4 text-ink-muted" /> {service.duration}
                </dd>
              </div>
            </dl>

            <div className="mt-4 rounded-xl border border-gold-light bg-gold-light/30 p-4">
              <p className="flex items-center gap-2 font-semibold text-ink">
                <Sparkles className="h-4 w-4 text-gold" /> نقاطك من هذه الخدمة
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
                {TIERS.map((t) => (
                  <div key={t.id} className="rounded-lg bg-white/80 px-2 py-2">
                    <p className="text-xs text-ink-muted">{t.name}</p>
                    <p className="font-bold text-ink">{Math.floor(service.price * t.multiplier)}+</p>
                  </div>
                ))}
              </div>
            </div>

            <Link href={`/booking?service=${service.id}`} className="btn-primary mt-6 w-full">
              <CalendarHeart className="h-5 w-5" /> احجزي هذه الخدمة
            </Link>
          </div>
        </aside>
      </section>

      <section className="section border-t border-line/60 pt-12">
        <div className="container">
          <h2 className="section-title">قد يعجبك أيضاً</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((s) => (
              <ServiceCard key={s.id} service={s} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
