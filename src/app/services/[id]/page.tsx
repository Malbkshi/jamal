import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { services, getService, categories } from '@/data/services';
import ServiceCard from '@/components/service-card';
import { TIERS, numberFmt } from '@/lib/loyalty';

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
  const others = services.filter((s) => s.id !== service.id).slice(0, 2);

  return (
    <>
      {/* The treatment: head, price and duration beside its photograph */}
      <section className="border-b border-line">
        <div className="container grid items-center gap-12 py-12 lg:grid-cols-2 lg:gap-16 lg:py-20">
          <div>
            <Link href="/services" className="link text-sm">
              كل الخدمات
            </Link>
            <p className="mt-8 text-sm text-ink-muted">{categories[service.category]}</p>
            <h1 className="mt-2 text-display font-bold">{service.title}</h1>
            <p className="lead mt-6 text-ink-soft">{service.description}</p>
            <dl className="mt-8 flex gap-12 border-t border-line pt-6">
              <div>
                <dt className="text-sm text-ink-muted">السعر يبدأ من</dt>
                <dd className="tabular m-0 mt-1 font-display text-title font-bold">{numberFmt.format(service.price)} د.ل</dd>
              </div>
              <div>
                <dt className="text-sm text-ink-muted">المدة</dt>
                <dd className="m-0 mt-1 font-display text-title font-bold">{service.duration}</dd>
              </div>
            </dl>
            <Link href={`/booking?service=${service.id}`} className="btn-primary mt-10">
              احجزي هذه الخدمة
            </Link>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-paper-2 lg:aspect-[4/5]">
            {service.image_url && (
              <Image src={service.image_url} alt={service.title} fill priority sizes="(max-width: 1024px) 100vw, 640px" className="object-cover" />
            )}
          </div>
        </div>
      </section>

      {/* What it includes, and the points it earns */}
      <section style={{ paddingBlock: 'var(--section-gap-s)' }}>
        <div className="container grid gap-16 lg:grid-cols-[5fr_7fr]">
          <div>
            <h2 className="text-section font-bold">عن الجلسة</h2>
            <p className="lead mt-6 text-ink-soft">{service.long_description ?? service.description}</p>
          </div>
          <div className="grid gap-12 md:grid-cols-2">
            {service.features && (
              <div>
                <h3 className="text-title font-bold">ما تتضمنه</h3>
                <ul className="m-0 mt-4 list-none border-t border-ink p-0">
                  {service.features.map((f) => (
                    <li key={f} className="border-b border-line py-4">
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <h3 className="text-title font-bold">نقاطك من هذه الجلسة</h3>
              <table className="mt-4 w-full border-collapse border-t border-ink text-right">
                <caption className="sr-only">النقاط حسب مستوى العضوية</caption>
                <tbody>
                  {TIERS.map((t) => (
                    <tr key={t.id} className="border-b border-line">
                      <th scope="row" className="py-4 font-normal">العضوية {t.name}</th>
                      <td className="tabular py-4 text-left font-semibold">{numberFmt.format(Math.floor(service.price * t.multiplier))} نقطة</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Link href="/loyalty" className="link mt-6 inline-block text-sm">
                عن نادي الجمال
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Two more treatments */}
      <section className="border-t border-line" style={{ paddingBlock: 'var(--section-gap-s)' }}>
        <div className="container">
          <h2 className="text-section font-bold">علاجات أخرى</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {others.map((s) => (
              <ServiceCard key={s.id} service={s} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
