import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, CalendarHeart, Gift, Sparkles, Star, UserPlus, Users, ShieldCheck, Leaf, HeartHandshake } from 'lucide-react';
import { services } from '@/data/services';
import ServiceCard from '@/components/service-card';
import MembershipCard from '@/components/membership-card';
import { TIERS, WELCOME_POINTS, REFERRAL_POINTS } from '@/lib/loyalty';
import { site } from '@/lib/site';

const testimonials = [
  { name: 'مريم أحمد', quote: 'تجربتي في مركز منال الجمال كانت ممتازة. النتائج رائعة والموظفات محترفات ومهتمات جداً.' },
  { name: 'نور الشمري', quote: 'جربت العديد من المراكز لكن مركز منال الجمال من أفضلها من حيث الجودة والاهتمام بالتفاصيل.' },
  { name: 'سارة محمد', quote: 'أنا سعيدة جداً بنتائج جلسات الليزر، فريق العمل متعاون والمركز نظيف ومريح.' },
];

const steps = [
  { icon: UserPlus, title: 'سجّلي برقم هاتفك', text: `خلال دقيقة واحدة، واحصلي فوراً على ${WELCOME_POINTS} نقطة هدية.` },
  { icon: CalendarHeart, title: 'احجزي واستمتعي', text: 'مع كل زيارة تحصلين على نقطة عن كل دينار، وأكثر كلما ارتقت عضويتك.' },
  { icon: Gift, title: 'استبدلي نقاطك', text: 'بخصومات وجلسات ومنتجات Esthemax مجانية مباشرة من حسابك.' },
];

const values = [
  { icon: ShieldCheck, title: 'خبرة معتمدة', text: 'شهادات معتمدة في العناية بالبشرة والليزر والبلازما.' },
  { icon: Leaf, title: 'منتجات عالمية', text: 'نعمل بمنتجات Esthemax الكندية عالية الجودة.' },
  { icon: HeartHandshake, title: 'اهتمام بالتفاصيل', text: 'خطة عناية تناسب بشرتك واحتياجاتك أنتِ.' },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative -mt-20 overflow-hidden pt-20">
        <Image
          src="/images/hero/hero1.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="-scale-x-100 object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-cream via-cream/80 to-transparent" />
        <div className="container relative grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="eyebrow">{site.city}</p>
            <h1 className="mt-4 text-4xl font-bold leading-[1.25] md:text-6xl md:leading-[1.2]">
              جمالك يستحق
              <br />
              <span className="text-brand-600">عناية تكافئك</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-ink-soft md:text-xl md:leading-9">
              عناية بالبشرة، إزالة الشعر بالليزر، بلازما وجلسات Esthemax على يد خبيرات متخصصات. ومع نادي الجمال، كل زيارة
              تقرّبك من جلستك المجانية القادمة.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/booking" className="btn-primary">
                <CalendarHeart className="h-5 w-5" /> احجزي موعدك
              </Link>
              <Link href="/account/register" className="btn-outline">
                <Sparkles className="h-5 w-5" /> انضمي لنادي الجمال
              </Link>
            </div>
            <p className="mt-6 flex items-center gap-2 text-sm text-ink-muted">
              <Gift className="h-4 w-4 text-gold" /> {WELCOME_POINTS} نقطة هدية عند التسجيل — مجاناً
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-6 rounded-[2rem] bg-white/50 blur-2xl" />
            <MembershipCard
              name="عضوة نادي الجمال"
              points={1240}
              lifetimePoints={1240}
              code="MJ8K2Q"
              className="relative rotate-[-4deg]"
            />
            <div className="card relative -mt-2 mr-auto w-[78%] rotate-[3deg] p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                  <Gift className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold">جلسة تنظيف بشرة مجانية</p>
                  <p className="text-xs text-ink-muted">جاهزة للاستبدال · 600 نقطة</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values strip */}
      <section className="border-y border-line/60 bg-white">
        <div className="container grid gap-6 py-8 md:grid-cols-3">
          {values.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blush text-brand-600">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-bold">{title}</p>
                <p className="text-sm leading-6 text-ink-soft">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="section">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">خدماتنا</p>
              <h2 className="section-title mt-3">علاجات مصممة لبشرتك</h2>
              <p className="section-lead">كل خدمة تمنحك نقاطاً في نادي الجمال تلقائياً عند الزيارة.</p>
            </div>
            <Link href="/services" className="btn-ghost">
              جميع الخدمات <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.slice(0, 6).map((s) => (
              <ServiceCard key={s.id} service={s} />
            ))}
          </div>
        </div>
      </section>

      {/* Loyalty */}
      <section className="section relative overflow-hidden bg-ink text-white">
        <div className="pointer-events-none absolute -right-32 top-0 h-96 w-96 rounded-full bg-brand-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-gold/20 blur-3xl" />
        <div className="container relative">
          <div className="max-w-2xl">
            <p className="eyebrow text-brand-300 before:bg-brand-300">نادي الجمال</p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-white md:text-4xl">
              كل زيارة تُحتسب. وكل نقطة لها قيمة.
            </h2>
            <p className="mt-4 text-lg leading-8 text-white/70">
              برنامج الولاء الخاص بعميلات منال الجمال: اجمعي النقاط، ارتقي في العضوية، واستبدلي نقاطك بما تحبين.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <div key={title} className="rounded-xl2 border border-white/10 bg-white/5 p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-500/20 text-brand-200">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-display text-sm text-white/50">0{i + 1}</span>
                </div>
                <p className="mt-4 text-lg font-bold text-white">{title}</p>
                <p className="mt-1 leading-7 text-white/65">{text}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {TIERS.map((t) => (
              <div key={t.id} className={`rounded-xl2 bg-gradient-to-br ${t.card} p-[1px]`}>
                <div className="h-full rounded-[calc(1.25rem-1px)] bg-ink/85 p-6">
                  <p className="font-display text-xl font-bold text-white">العضوية {t.name}</p>
                  <p className="mt-1 text-sm text-white/55">
                    {t.min === 0 ? 'عند التسجيل' : `من ${t.min.toLocaleString('ar-LY')} نقطة`}
                  </p>
                  <ul className="mt-4 space-y-2 text-white/80">
                    {t.perks.map((p) => (
                      <li key={p} className="flex items-center gap-2">
                        <Star className="h-3.5 w-3.5 shrink-0 fill-current text-gold" /> {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/account/register" className="btn-light">
              انضمي الآن مجاناً
            </Link>
            <Link href="/loyalty" className="btn text-white/80 hover:text-white">
              تفاصيل البرنامج <ArrowLeft className="h-4 w-4" />
            </Link>
            <span className="flex items-center gap-2 text-sm text-white/55">
              <Users className="h-4 w-4" /> ادعي صديقتك واحصلي على {REFERRAL_POINTS} نقطة
            </span>
          </div>
        </div>
      </section>

      {/* Esthemax */}
      <section className="section">
        <div className="container grid items-center gap-12 lg:grid-cols-2">
          <div className="grid grid-cols-2 gap-4">
            {['gold-mask.jpg', 'egyptiam-rose.jpg', 'blue-glacier.jpg', 'charcoal-mask.jpg'].map((img, i) => (
              <div
                key={img}
                className={`relative aspect-square overflow-hidden rounded-xl2 bg-white shadow-soft ${i % 2 ? 'translate-y-6' : ''}`}
              >
                <Image src={`/images/esthemax/${img}`} alt="" fill sizes="(max-width: 1024px) 50vw, 300px" className="object-cover" />
              </div>
            ))}
          </div>
          <div>
            <Image src="/images/esthemax/esthemax_logo.png" alt="Esthemax" width={180} height={60} className="h-10 w-auto" />
            <h2 className="section-title mt-6">منتجات Esthemax الكندية</h2>
            <p className="section-lead">
              نستخدم ونوفّر مجموعة متكاملة من منتجات وأقنعة Esthemax الاحترافية، المصممة لتلبية احتياجات بشرتك وإبراز جمالها
              الطبيعي. ويمكنك استبدال نقاطك بمنتجاتها أيضاً.
            </p>
            <Link href="/esthemax" className="btn-outline mt-8">
              اكتشفي المنتجات <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section bg-blush/50">
        <div className="container">
          <p className="eyebrow">آراء عميلاتنا</p>
          <h2 className="section-title mt-3">ثقتكِ هي أجمل ما نملك</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.name} className="card flex flex-col p-7">
                <div className="flex gap-0.5 text-gold" aria-label="5 نجوم">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-lg leading-8 text-ink-soft">“{t.quote}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700">
                    {t.name.charAt(0)}
                  </span>
                  <span className="font-semibold">{t.name}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="container">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-700 to-brand-500 px-8 py-14 text-center text-white md:px-16">
            <Image src="/images/hero/hero5.png" alt="" fill sizes="100vw" className="object-cover opacity-15 mix-blend-overlay" />
            <div className="relative">
              <h2 className="font-display text-3xl font-bold text-white md:text-4xl">جاهزة لإطلالة أكثر إشراقاً؟</h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-white/85">
                احجزي موعدك أونلاين في أقل من دقيقة، أو تواصلي معنا مباشرة عبر واتساب.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/booking" className="btn-light">
                  <CalendarHeart className="h-5 w-5" /> احجزي موعدك
                </Link>
                <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="btn border border-white/40 text-white hover:bg-white/10">
                  تواصلي عبر واتساب
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
