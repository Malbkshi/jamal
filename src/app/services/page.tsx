import type { Metadata } from 'next';
import { services } from '@/data/services';
import ServiceCard from '@/components/service-card';
import PageHero from '@/components/page-hero';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'خدماتنا',
  description: 'العناية بالبشرة، إزالة الشعر بالليزر، علاجات الجسم، البلازما وباقات العروس في مركز منال الجمال بطرابلس.',
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="خدماتنا"
        title="علاجات بأحدث التقنيات"
        lead="اختاري الخدمة المناسبة لكِ. كل دينار تدفعينه يمنحك نقطة على الأقل في نادي الجمال."
      >
        <Link href="/loyalty" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline">
          <Sparkles className="h-4 w-4" /> كيف تعمل النقاط؟
        </Link>
      </PageHero>
      <section className="section pt-12">
        <div className="container grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      </section>
    </>
  );
}
