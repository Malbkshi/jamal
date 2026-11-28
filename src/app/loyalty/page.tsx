import type { Metadata } from 'next';
import Link from 'next/link';
import { Gift, Star, UserPlus, CalendarHeart, Users, Cake, ChevronDown } from 'lucide-react';
import PageHero from '@/components/page-hero';
import { TIERS, WELCOME_POINTS, REFERRAL_POINTS, numberFmt } from '@/lib/loyalty';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export const metadata: Metadata = {
  title: 'نادي الجمال — برنامج الولاء',
  description: 'اجمعي النقاط مع كل زيارة لمركز منال الجمال واستبدليها بجلسات ومنتجات مجانية.',
};

export const revalidate = 300;

const fallbackRewards = [
  { title: 'خصم 20 دينار', description: 'خصم على أي خدمة في زيارتك القادمة', points_cost: 200 },
  { title: 'جلسة تنظيف بشرة مجانية', description: 'جلسة عناية بالبشرة كاملة هدية منّا', points_cost: 600 },
  { title: 'منتج Esthemax هدية', description: 'اختاري منتجاً من مجموعة Esthemax', points_cost: 900 },
  { title: 'جلسة ليزر منطقة صغيرة', description: 'جلسة إزالة شعر بالليزر لمنطقة صغيرة', points_cost: 1200 },
];

async function getRewards() {
  if (!isSupabaseConfigured) return fallbackRewards;
  const { data } = await supabase.from('rewards').select('title,description,points_cost').eq('active', true).order('points_cost');
  return data && data.length ? data : fallbackRewards;
}

const ways = [
  { icon: UserPlus, title: 'عند التسجيل', points: `${WELCOME_POINTS} نقطة`, text: 'هدية ترحيب فور إنشاء حسابك.' },
  { icon: CalendarHeart, title: 'مع كل زيارة', points: '1 نقطة / دينار', text: 'تُضاف تلقائياً بعد إتمام الخدمة، وتزيد حسب عضويتك.' },
  { icon: Users, title: 'دعوة صديقة', points: `${REFERRAL_POINTS} نقطة`, text: 'عندما تزورنا صديقتك لأول مرة بكود الدعوة الخاص بك.' },
  { icon: Cake, title: 'عيد ميلادك', points: 'هدية', text: 'أضيفي تاريخ ميلادك لنفاجئك بهدية خاصة.' },
];

const faqs = [
  { q: 'هل الانضمام مجاني؟', a: 'نعم، الانضمام مجاني تماماً. كل ما تحتاجينه هو رقم هاتفك.' },
  { q: 'متى تُضاف النقاط إلى حسابي؟', a: 'بعد إتمام الزيارة وتسجيلها من قبل فريق الاستقبال، عادةً في نفس اليوم.' },
  { q: 'حجزت قبل أن أنشئ حساباً، هل أخسر النقاط؟', a: 'لا. أنشئي حسابك بنفس رقم الهاتف الذي حجزتِ به وسنربط حجوزاتك بحسابك تلقائياً.' },
  { q: 'كيف أستخدم المكافأة؟', a: 'استبدلي النقاط من صفحة حسابك لتحصلي على كود، ثم اعرضيه في الاستقبال عند زيارتك.' },
  { q: 'هل يمكن أن تنخفض عضويتي؟', a: 'لا. العضوية تُحتسب من مجموع النقاط التي جمعتِها منذ انضمامك، واستبدال النقاط لا يؤثر عليها.' },
];

export default async function LoyaltyPage() {
  const rewards = await getRewards();
  return (
    <>
      <PageHero
        eyebrow="برنامج الولاء"
        title="نادي الجمال"
        lead="طريقتنا لنقول شكراً. اجمعي النقاط مع كل زيارة، ارتقي في العضوية، واستبدلي نقاطك بجلسات ومنتجات مجانية."
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/account/register" className="btn-primary"><Gift className="h-5 w-5" /> انضمي واحصلي على {WELCOME_POINTS} نقطة</Link>
          <Link href="/account/login" className="btn-outline">لدي حساب</Link>
        </div>
      </PageHero>

      <section className="section">
        <div className="container">
          <h2 className="section-title">كيف تجمعين النقاط</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ways.map(({ icon: Icon, title, points, text }) => (
              <div key={title} className="card p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blush text-brand-600"><Icon className="h-5 w-5" /></span>
                <p className="mt-4 text-sm font-semibold text-ink-muted">{title}</p>
                <p className="font-display text-2xl font-bold text-brand-700">{points}</p>
                <p className="mt-2 leading-7 text-ink-soft">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container">
          <h2 className="section-title">مستويات العضوية</h2>
          <p className="section-lead">كلما جمعتِ نقاطاً أكثر، ارتقت عضويتك وزادت نقاطك عن كل دينار.</p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TIERS.map((t) => (
              <div key={t.id} className="card overflow-hidden">
                <div className={`bg-gradient-to-br ${t.card} px-6 py-8 text-white`}>
                  <p className="text-sm text-white/80">العضوية</p>
                  <p className="font-display text-3xl font-bold">{t.name}</p>
                  <p className="mt-2 text-white/85">{t.min === 0 ? 'من أول يوم' : `من ${numberFmt.format(t.min)} نقطة مجمّعة`}</p>
                </div>
                <ul className="space-y-3 p-6">
                  {t.perks.map((p) => (
                    <li key={p} className="flex items-center gap-2.5">
                      <Star className="h-4 w-4 shrink-0 fill-current text-gold" /> {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">المكافآت</h2>
          <p className="section-lead">أمثلة لما يمكنك الحصول عليه بنقاطك.</p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {rewards.map((r) => (
              <div key={r.title} className="card flex flex-col p-6">
                <span className="chip w-fit bg-gold-light/50 text-ink">{numberFmt.format(r.points_cost)} نقطة</span>
                <p className="mt-4 text-lg font-bold">{r.title}</p>
                {r.description && <p className="mt-1 text-ink-soft">{r.description}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-blush/50">
        <div className="container grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="section-title">أسئلة شائعة</h2>
            <div className="mt-8 space-y-3">
              {faqs.map((f) => (
                <details key={f.q} className="group card p-5 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold">
                    {f.q}
                    <ChevronDown className="h-5 w-5 shrink-0 text-ink-muted transition group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 leading-7 text-ink-soft">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
          <div id="terms" className="scroll-mt-28">
            <h2 className="section-title">شروط البرنامج</h2>
            <ul className="mt-8 list-disc space-y-3 pr-5 leading-7 text-ink-soft marker:text-brand-400">
              <li>تُحتسب النقاط على المبلغ المدفوع فعلياً بعد أي خصم.</li>
              <li>النقاط شخصية ولا يمكن تحويلها أو استبدالها نقداً.</li>
              <li>يُستخدم كود المكافأة مرة واحدة فقط ويجب عرضه عند الزيارة.</li>
              <li>مكافأة دعوة الصديقة تُمنح مرة واحدة لكل صديقة جديدة بعد زيارتها الأولى.</li>
              <li>يحق للمركز تعديل المكافآت أو قيمة النقاط مع إشعار مسبق على هذه الصفحة.</li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
