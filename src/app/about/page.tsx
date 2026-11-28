import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Award, Heart, BadgeCheck, CalendarHeart } from 'lucide-react';
import PageHero from '@/components/page-hero';

export const metadata: Metadata = {
  title: 'من نحن',
  description: 'تعرفي على مركز منال الجمال وفريقنا المتخصص في العناية بالبشرة وإزالة الشعر بالليزر في طرابلس.',
};

const values = [
  { icon: Award, title: 'الجودة', text: 'نلتزم بأعلى معايير الجودة في جميع خدماتنا.' },
  { icon: Heart, title: 'الاهتمام', text: 'نهتم بكل تفاصيل العناية بعميلاتنا لضمان تجربة مثالية.' },
  { icon: BadgeCheck, title: 'التميز', text: 'نسعى دائماً للتميز والريادة في مجال العناية بالبشرة.' },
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
      <PageHero
        eyebrow="من نحن"
        title="عن مركز منال الجمال"
        lead="مركز متخصص في العناية بالبشرة وإزالة الشعر، تأسس على يد خبيرات في مجال التجميل لتقديم خدمات متميزة بجودة عالمية."
      />

      <section className="section">
        <div className="container grid items-center gap-12 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] shadow-soft">
            <Image src="/images/hero/hero4.png" alt="غرفة العلاج في مركز منال الجمال" fill sizes="(max-width:1024px) 100vw, 600px" className="object-cover" />
          </div>
          <div>
            <h2 className="section-title">مكانك للعناية والاسترخاء</h2>
            <p className="mt-5 text-lg leading-9 text-ink-soft">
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

      <section className="section bg-white">
        <div className="container">
          <h2 className="section-title">قيمنا</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {values.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-xl2 bg-cream p-7">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-600 shadow-soft"><Icon className="h-5 w-5" /></span>
                <p className="mt-4 text-xl font-bold">{title}</p>
                <p className="mt-1 leading-7 text-ink-soft">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">مؤسسة المركز</p>
            <h2 className="section-title mt-3">مدينا بيجوفيتش</h2>
            <p className="mt-5 text-lg leading-9 text-ink-soft">
              خبيرة متخصصة في مجال العناية بالبشرة وإزالة الشعر بالليزر. حصلت على عدة شهادات معتمدة من مؤسسات متخصصة في
              البوسنة والهرسك في مجال التجميل والعناية بالبشرة، وعملت في العديد من المراكز المرموقة قبل تأسيس مركز منال الجمال.
            </p>
            <p className="mt-4 text-lg leading-9 text-ink-soft">
              تؤمن بأن الجمال الحقيقي يبدأ من العناية الصحيحة بالبشرة، وتسعى دائماً لمساعدة عميلاتها للوصول إلى أفضل النتائج
              باستخدام أحدث التقنيات وأفضل المنتجات العالمية.
            </p>
          </div>
          <div className="card p-7 md:p-9">
            <h3 className="text-xl font-bold">شهاداتنا واعتماداتنا</h3>
            <ul className="mt-5 space-y-3">
              {certifications.map((c) => (
                <li key={c} className="flex items-start gap-3">
                  <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                  <span className="leading-7">{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="container pb-20">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-[1.75rem] bg-ink px-8 py-10 text-white md:px-12">
          <div>
            <p className="font-display text-2xl font-bold text-white md:text-3xl">نتطلع لاستقبالك</p>
            <p className="mt-2 text-white/70">احجزي موعدك الآن واحصلي على نقاط من أول زيارة.</p>
          </div>
          <Link href="/booking" className="btn-light"><CalendarHeart className="h-5 w-5" /> احجزي موعدك</Link>
        </div>
      </section>
    </>
  );
}
