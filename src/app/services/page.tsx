import type { Metadata } from 'next';
import Link from 'next/link';
import { services } from '@/data/services';
import ServiceCard from '@/components/service-card';
import PageHero from '@/components/page-hero';

export const metadata: Metadata = {
  title: 'خدماتنا',
  description: 'العناية بالبشرة، إزالة الشعر بالليزر، علاجات الجسم، البلازما وباقات العروس في مركز منال الجمال بطرابلس.',
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        title="سبعة علاجات، بأسعار واضحة"
        lead="اختاري العلاج المناسب لبشرتك. كل دينار تدفعينه يُضاف نقطةً في نادي الجمال."
      >
        <Link href="/loyalty" className="link mt-6 inline-block">
          كيف تعمل النقاط
        </Link>
      </PageHero>
      <section style={{ paddingBlock: 'var(--section-gap-s)' }}>
        <div className="container grid gap-8 md:grid-cols-2">
          {services.map((s, i) => (
            <ServiceCard key={s.id} service={s} lead={i === 0} />
          ))}
        </div>
      </section>
    </>
  );
}
