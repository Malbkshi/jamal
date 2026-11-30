import type { Metadata } from 'next';
import PageHero from '@/components/page-hero';
import { site } from '@/lib/site';
import ContactForm from './contact-form';

export const metadata: Metadata = {
  title: 'تواصلي معنا',
  description: 'تواصلي مع مركز منال الجمال في طرابلس عبر الهاتف أو واتساب أو إنستغرام.',
};

const channels = [
  { label: 'واتساب', value: 'الطريقة الأسرع للرد', href: site.whatsapp, external: true },
  { label: 'الهاتف', value: site.phone, href: site.phoneHref, ltr: true },
  { label: 'إنستغرام', value: '@manaljcenter', href: site.instagram, external: true, ltr: true },
  { label: 'البريد الإلكتروني', value: site.email, href: `mailto:${site.email}`, ltr: true },
  { label: 'العنوان', value: `${site.city}، افتحي الخريطة`, href: site.maps, external: true },
];

export default function ContactPage() {
  return (
    <>
      <PageHero title="يسعدنا سماعك" lead="لأي استفسار عن خدماتنا أو مواعيدك أو نادي الجمال، نحن هنا لمساعدتك." />
      <section style={{ paddingBlock: 'var(--section-gap-s)' }}>
        <div className="container grid gap-16 lg:grid-cols-2">
          <ul className="m-0 list-none border-t border-ink p-0">
            {channels.map(({ label, value, href, external, ltr }) => (
              <li key={label} className="border-b border-line">
                <a
                  href={href}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="grid grid-cols-[9rem_1fr] items-baseline gap-4 py-6 transition-colors duration-short hover:bg-paper-2 md:px-4"
                >
                  <span className="text-ink-soft">{label}</span>
                  <span className="text-lg font-semibold text-ink" dir={ltr ? 'ltr' : undefined} style={ltr ? { textAlign: 'right' } : undefined}>
                    {value}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <div>
            <h2 className="text-section font-bold">أرسلي رسالة</h2>
            <p className="lead mt-4 text-ink-soft">ستُفتح محادثة واتساب برسالتك جاهزة للإرسال.</p>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
