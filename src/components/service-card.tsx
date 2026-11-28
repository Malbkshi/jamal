import Image from 'next/image';
import Link from 'next/link';
import { Clock, ArrowLeft, Sparkles } from 'lucide-react';
import type { Service } from '@/data/services';
import { categories } from '@/data/services';

export default function ServiceCard({ service }: { service: Service }) {
  return (
    <Link
      href={`/services/${service.id}`}
      className="group card flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-blush">
        {service.image_url && (
          <Image
            src={service.image_url}
            alt={service.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        )}
        <span className="chip absolute right-3 top-3 bg-white/90 text-ink-soft backdrop-blur">
          {categories[service.category] ?? 'خدمة'}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl font-bold">{service.title}</h3>
        <p className="mt-2 line-clamp-2 leading-7 text-ink-soft">{service.description}</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4" /> {service.duration}
          </span>
          <span className="inline-flex items-center gap-1.5 text-gold">
            <Sparkles className="h-4 w-4" /> +{service.price} نقطة
          </span>
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-line/70 pt-4 mt-5">
          <span className="text-lg font-bold text-ink">
            {service.price} <span className="text-sm font-medium text-ink-muted">د.ل</span>
          </span>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
            التفاصيل <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  );
}
