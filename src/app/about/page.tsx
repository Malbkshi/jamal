import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import PageHero from '@/components/page-hero';

export const metadata: Metadata = {
  title: 'من نحن',
  description: 'تعرفي على مركز منال الجمال وفريقنا المتخصص في العناية بالبشرة وإزالة الشعر بالليزر في طرابلس.',
};

const values = [
  { title: 'الجودة', text: 'نلتزم بأعلى معايير الجودة في جميع خدماتنا.' },
  { title: 'الاهتمام', text: 'نهتم بكل تفاصيل العناية بعميلاتنا لضمان تجربة مثالية.' },
  { title: 'التميز', text: 'نسعى دائماً للتميز والريادة في مجال العناية بالبشرة.' },
];

const certifications = [
  'شهادة اعتماد في العناية بالبشرة',
  'شهادة اعتماد في تقنيات إزالة الشعر بالليزر',
  'شهادة في استعمال البلازما',
  'شهادة جودة المنتجات والخدمات المستخدمة من Esthemax',
  'شهادة اعتماد في تقنيات مكافحة الشيخوخة المتقدمة',
  'شهادة صيدلة معتمدة من الهيئة الصحية البوسنية',
];

export default function AboutPage() {
  return (
    <>
      <PageHero title="عن مركز منال الجمال" lead="مركز متخصص في العناية بالبشرة وإزالة الشعر، تأسس على يد خبيرات في مجال التجميل لتقديم خدمات متميزة بجودة عالمية." />

      {/* The room, Split, the photograph on seven columns */}
      <section style={{ paddingBlock: 'var(--section-gap-s)' }}>
        <div className="container grid items-center gap-12 lg:grid-cols-[7fr_5fr] lg:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-paper-2" data-slot="about-room" data-alt="المركز من الداخل">
            <Image src="/images/hero/hero4.png" alt="غرفة العلاج في مركز منال الجمال" fill sizes="(max-width:1024px) 100vw, 760px" className="object-cover" />
          </div>
          <div>
            <h2 className="text-section font-bold">مكانك للعناية والاسترخاء</h2>
            <p className="mt-6 text-lg leading-9 text-ink-soft">
              يتميز المركز بموقعه المركزي وتجهيزاته الحديثة وفريقه المتخصص، مما يجعله وجهة مثالية للسيدات الباحثات عن
              الجمال والعناية بالبشرة.
            </p>
            <p className="mt-4 text-lg leading-9 text-ink-soft">
              رؤيتنا أن نكون الوجهة الأولى للعناية بالبشرة وإزالة الشعر في المنطقة، من خلال خدمات عالية الجودة بأحدث
              التقنيات العالمية على يد فريق من الخبيرات المتخصصات.
            </p>
          </div>
        </div>
      </section>

      {/* The founder, her text beside her certificates as rows */}
      <section className="bg-paper-2" style={{ paddingBlock: 'var(--section-gap-s)' }}>
        <div className="container grid gap-16 lg:grid-cols-2">
          <div>
            <h2 className="text-section font-bold">مدينا بيجوفيتش، مؤسسة المركز</h2>
            <p className="mt-6 text-lg leading-9 text-ink-soft">
              خبيرة متخصصة في مجال العناية بالبشرة وإزالة الشعر بالليزر. حصلت على عدة شهادات معتمدة من مؤسسات متخصصة في
              البوسنة والهرسك في مجال التجميل والعناية بالبشرة، وعملت في العديد من المراكز المرموقة قبل تأسيس مركز منال الجمال.
            </p>
            <p className="mt-4 text-lg leading-9 text-ink-soft">
              تؤمن بأن الجمال الحقيقي يبدأ من العناية الصحيحة بالبشرة، وتسعى دائماً لمساعدة عميلاتها للوصول إلى أفضل النتائج
              باستخدام أحدث التقنيات وأفضل المنتجات العالمية.
            </p>
          </div>
          <div>
            <h3 className="text-title font-bold">شهاداتنا واعتماداتنا</h3>
            <ul className="m-0 mt-6 list-none border-t border-ink p-0">
              {certifications.map((c) => (
                <li key={c} className="border-b border-line py-4">
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Values, three rows, then the booking */}
      <section style={{ paddingBlock: 'var(--section-gap-s)' }}>
        <div className="container grid gap-12 lg:grid-cols-[4fr_8fr] lg:gap-16">
          <div>
            <h2 className="text-section font-bold">قيمنا</h2>
            <Link href="/booking" className="btn-primary mt-8">
              احجزي موعداً
            </Link>
          </div>
          <dl className="m-0 border-t border-ink">
            {values.map((v) => (
              <div key={v.title} className="grid gap-2 border-b border-line py-7 md:grid-cols-[10rem_1fr] md:gap-8">
                <dt className="font-display text-title font-bold">{v.title}</dt>
                <dd className="m-0 text-lg text-ink-soft">{v.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
