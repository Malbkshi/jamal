import Image from 'next/image';
import Link from 'next/link';
import { services } from '@/data/services';
import { TIERS, WELCOME_POINTS, REFERRAL_POINTS, numberFmt } from '@/lib/loyalty';
import { site } from '@/lib/site';

const steps = [
  { title: 'سجّلي برقم هاتفك', text: `حساب مجاني في دقيقة، و${WELCOME_POINTS} نقطة هدية فوراً.` },
  { title: 'احجزي وزوري المركز', text: 'نقطة عن كل دينار بعد كل جلسة، وأكثر مع ارتقاء عضويتك.' },
  { title: 'استبدلي نقاطك', text: 'بخصومات وجلسات ومنتجات Esthemax، مباشرة من حسابك.' },
];

const esthemax = [
  { src: '/images/esthemax/gold-mask.jpg', alt: 'قناع Gold Mask من Esthemax على وجه عميلة' },
  { src: '/images/esthemax/egyptiam-rose.jpg', alt: 'قناع Egyptian Rose من Esthemax' },
  { src: '/images/esthemax/blue-glacier.jpg', alt: 'قناع Blue Glacier من Esthemax' },
  { src: '/images/esthemax/charcoal-mask.jpg', alt: 'قناع Charcoal من Esthemax' },
];

export default function Home() {
  return (
    <>
      {/* Hero, Settled: the head on six columns, the treatment room on six */}
      <section className="border-b border-line">
        <div className="container grid items-center gap-12 py-12 lg:min-h-[calc(100svh-72px)] lg:grid-cols-2 lg:gap-16 lg:py-14">
          <div>
            <h1 className="text-display font-bold">
              عناية بالبشرة
              <br />
              في طرابلس
            </h1>
            <p className="lead mt-6 text-ink-soft">
              إزالة الشعر بالليزر والبلازما وجلسات Esthemax، على يد مدينا بيجوفيتش وفريقها.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link href="/booking" className="btn-primary">
                احجزي موعداً
              </Link>
              <Link href="#menu" className="btn-ghost">
                قائمة العلاجات والأسعار
              </Link>
            </div>
          </div>

          <figure className="m-0">
            <div
              data-slot="hero-room"
              data-alt="غرفة العلاج في مركز منال الجمال"
              className="relative aspect-[4/3] w-full overflow-hidden rounded-card lg:aspect-auto lg:h-[min(68svh,600px)]"
            >
              <Image
                src="/images/hero/hero4.png"
                alt="غرفة العلاج في مركز منال الجمال"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 640px"
                className="object-cover"
              />
            </div>
          </figure>
        </div>
      </section>

      {/* The treatment menu, Rows, every row bookable (the signature) */}
      <section id="menu" className="scroll-mt-24" style={{ paddingBlock: 'var(--section-gap)' }}>
        <div className="container grid gap-12 lg:grid-cols-[4fr_8fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="text-section font-bold">قائمة العلاجات والأسعار</h2>
            <p className="lead mt-5 text-ink-soft">كل دينار تدفعينه يُضاف نقطةً في نادي الجمال.</p>
            <Link href="/booking" className="btn-primary mt-8">
              احجزي موعداً
            </Link>
          </div>

          <ol className="m-0 list-none border-t border-ink p-0">
            {services.map((s) => (
              <li key={s.id} className="border-b border-line">
                <Link
                  href={`/services/${s.id}`}
                  className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-2 py-7 transition-colors duration-short hover:bg-paper-2 md:grid-cols-[1fr_auto_auto] md:px-4"
                >
                  <span>
                    <span className="block font-display text-title font-bold text-ink">{s.title}</span>
                    <span className="mt-1 block text-ink-soft">{s.description}</span>
                  </span>
                  <span className="hidden whitespace-nowrap text-ink-soft md:block">{s.duration}</span>
                  <span className="tabular whitespace-nowrap text-lg font-semibold text-ink">
                    {numberFmt.format(s.price)} د.ل
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Esthemax, Split: the products on seven columns, the line on five */}
      <section className="border-t border-line" style={{ paddingBlock: 'var(--section-gap-s)' }}>
        <div className="container grid items-center gap-12 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <div>
            <Image src="/images/esthemax/esthemax_logo.png" alt="Esthemax" width={180} height={60} className="h-9 w-auto" />
            <h2 className="mt-8 text-section font-bold">أقنعة Esthemax الكندية</h2>
            <p className="lead mt-5 text-ink-soft">نستخدمها في جلساتنا ونوفرها لبشرتك في البيت، ويمكنك أخذها مقابل نقاطك.</p>
            <Link href="/esthemax" className="link mt-8 inline-block">
              كل منتجات Esthemax
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:gap-6">
            {esthemax.map((p) => (
              <div key={p.src} className="relative aspect-square overflow-hidden rounded-card bg-surface">
                <Image src={p.src} alt={p.alt} fill sizes="(max-width: 1024px) 50vw, 360px" className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* نادي الجمال, Band: steps, then the tiers as a table */}
      <section className="bg-night text-night-ink" style={{ paddingBlock: 'var(--section-gap-s)' }}>
        <div className="container">
          <div className="grid gap-6 lg:grid-cols-[5fr_7fr] lg:items-end lg:gap-16">
            <h2 className="text-section font-bold text-night-ink">نادي الجمال: نقاط مع كل زيارة</h2>
            <p className="lead text-night-muted">برنامج الولاء لعميلات المركز. الانضمام مجاني، وصديقتك تمنحك {REFERRAL_POINTS} نقطة.</p>
          </div>

          <ol className="m-0 mt-16 grid list-none gap-10 p-0 md:grid-cols-3 md:gap-8">
            {steps.map((st, i) => (
              <li key={st.title} className="border-t pt-6" style={{ borderTopColor: 'var(--color-ink-2)' }}>
                <span className="font-display text-display-s font-bold text-brand-300 tabular" aria-hidden="true">
                  {numberFmt.format(i + 1)}
                </span>
                <h3 className="mt-4 text-title font-bold text-night-ink">{st.title}</h3>
                <p className="mt-2 text-night-muted">{st.text}</p>
              </li>
            ))}
          </ol>

          <div className="mt-20 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-right">
              <caption className="sr-only">مستويات العضوية</caption>
              <thead>
                <tr className="text-sm text-night-muted">
                  <th scope="col" className="pb-4 font-normal">العضوية</th>
                  <th scope="col" className="pb-4 font-normal">تبدأ من</th>
                  <th scope="col" className="pb-4 font-normal">النقاط لكل دينار</th>
                  <th scope="col" className="pb-4 font-normal">ميزة إضافية</th>
                </tr>
              </thead>
              <tbody>
                {TIERS.map((t) => (
                  <tr key={t.id} className="border-t" style={{ borderTopColor: 'var(--color-ink-2)' }}>
                    <th scope="row" className="py-6 font-display text-title font-bold text-night-ink">{t.name}</th>
                    <td className="tabular py-6">{t.min === 0 ? 'التسجيل' : `${numberFmt.format(t.min)} نقطة`}</td>
                    <td className="tabular py-6">{numberFmt.format(t.multiplier)}</td>
                    <td className="py-6 text-night-muted">{t.perks[t.perks.length - 1]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-14 flex flex-wrap items-center gap-6">
            <Link href="/account/register" className="btn-light">
              انضمي مجاناً
            </Link>
            <Link href="/loyalty" className="text-night-ink underline decoration-1 underline-offset-4 hover:text-brand-200">
              تفاصيل البرنامج والمكافآت
            </Link>
          </div>
        </div>
      </section>

      {/* Statement, the founder's conviction, from the about page */}
      <section style={{ paddingBlock: 'var(--section-gap-l)' }}>
        <div className="container">
          <blockquote className="m-0 max-w-[22ch] font-display text-display-s font-bold text-ink">
            الجمال الحقيقي يبدأ من العناية الصحيحة بالبشرة.
          </blockquote>
          <p className="mt-8 text-ink-soft">
            مدينا بيجوفيتش، مؤسسة المركز.{' '}
            <Link href="/about" className="link">
              عن المركز وشهاداتنا
            </Link>
          </p>
        </div>
      </section>

      {/* Visit, how to reach the centre, and the booking again */}
      <section className="border-t border-line" style={{ paddingBlock: 'var(--section-gap-s)' }}>
        <div className="container grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <div>
            <h2 className="text-section font-bold">زورينا في طرابلس</h2>
            <Link href="/booking" className="btn-primary mt-8">
              احجزي موعداً
            </Link>
          </div>
          <dl className="m-0 border-t border-ink">
            {[
              { k: 'العنوان', v: `${site.city}`, href: site.maps, label: 'افتحي الخريطة', ext: true },
              { k: 'الهاتف', v: site.phone, href: site.phoneHref, label: 'اتصلي بنا', ltr: true },
              { k: 'واتساب', v: 'للحجز والاستفسار', href: site.whatsapp, label: 'راسلينا', ext: true },
              { k: 'إنستغرام', v: '@manaljcenter', href: site.instagram, label: 'تابعينا', ext: true, ltr: true },
            ].map((row) => (
              <div key={row.k} className="grid grid-cols-[5rem_minmax(0,1fr)] items-baseline gap-x-4 gap-y-2 sm:grid-cols-[7rem_minmax(0,1fr)_auto] border-b border-line py-6">
                <dt className="text-ink-soft">{row.k}</dt>
                <dd className="m-0 text-lg font-semibold text-ink" dir={row.ltr ? 'ltr' : undefined} style={row.ltr ? { textAlign: 'right' } : undefined}>
                  {row.v}
                </dd>
                <dd className="m-0 col-start-2 sm:col-start-auto">
                  <a
                    href={row.href}
                    {...(row.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="link"
                  >
                    {row.label}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
