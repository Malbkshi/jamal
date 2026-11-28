import type { Metadata } from 'next';
import { Phone, MessageCircle, Instagram, MapPin, Mail } from 'lucide-react';
import PageHero from '@/components/page-hero';
import { site } from '@/lib/site';
import ContactForm from './contact-form';

export const metadata: Metadata = {
  title: 'تواصلي معنا',
  description: 'تواصلي مع مركز منال الجمال في طرابلس عبر الهاتف أو واتساب أو إنستغرام.',
};

const channels = [
  { icon: MessageCircle, label: 'واتساب', value: 'الطريقة الأسرع للرد', href: site.whatsapp, external: true },
  { icon: Phone, label: 'الهاتف', value: site.phone, href: site.phoneHref, ltr: true },
  { icon: Instagram, label: 'إنستغرام', value: '@manaljcenter', href: site.instagram, external: true, ltr: true },
  { icon: Mail, label: 'البريد الإلكتروني', value: site.email, href: `mailto:${site.email}`, ltr: true },
  { icon: MapPin, label: 'العنوان', value: `${site.city} — افتحي الخريطة`, href: site.maps, external: true },
];

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="تواصلي معنا" title="يسعدنا سماعك" lead="لأي استفسار عن خدماتنا أو مواعيدك أو نادي الجمال، نحن هنا لمساعدتك." />
      <section className="section pt-12">
        <div className="container grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-3">
            {channels.map(({ icon: Icon, label, value, href, external, ltr }) => (
              <a
                key={label}
                href={href}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-lift"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blush text-brand-600"><Icon className="h-5 w-5" /></span>
                <span>
                  <span className="block text-sm text-ink-muted">{label}</span>
                  <span className="font-semibold" dir={ltr ? 'ltr' : undefined}>{value}</span>
                </span>
              </a>
            ))}
          </div>
          <div className="card p-7 md:p-9">
            <h2 className="text-2xl font-bold">أرسلي رسالة</h2>
            <p className="mt-1 text-ink-soft">ستُفتح محادثة واتساب برسالتك جاهزة للإرسال.</p>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
