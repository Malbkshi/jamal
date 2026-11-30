import Image from 'next/image';
import Link from 'next/link';
import type { Service } from '@/data/services';
import { categories } from '@/data/services';
import { numberFmt } from '@/lib/loyalty';

export default function ServiceCard({ service, lead = false }: { service: Service; lead?: boolean }) {
  return (
    <Link
      href={`/services/${service.id}`}
      className={`group flex flex-col overflow-hidden rounded-card bg-surface transition-colors duration-short hover:bg-paper-2 ${lead ? 'md:col-span-2' : ''}`}
    >
      <div className={`relative overflow-hidden bg-paper-2 ${lead ? 'aspect-[16/9] md:aspect-[21/9]' : 'aspect-[4/3]'}`}>
        {service.image_url && (
          <Image
            src={service.image_url}
            alt={service.title}
            fill
            sizes={lead ? '(max-width: 768px) 100vw, 1280px' : '(max-width: 768px) 100vw, 640px'}
            className="object-cover"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6 md:p-8">
        <p className="text-sm text-ink-muted">{categories[service.category] ?? 'خدمة'}</p>
        <h3 className="mt-2 text-title font-bold">{service.title}</h3>
        <p className="mt-3 text-ink-soft">{service.description}</p>
        <dl className="mt-6 flex items-baseline gap-8 border-t border-line pt-5">
          <div>
            <dt className="text-sm text-ink-muted">السعر</dt>
            <dd className="tabular m-0 text-lg font-semibold text-ink">{numberFmt.format(service.price)} د.ل</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-muted">المدة</dt>
            <dd className="m-0 text-lg font-semibold text-ink">{service.duration}</dd>
          </div>
        </dl>
      </div>
    </Link>
  );
}
