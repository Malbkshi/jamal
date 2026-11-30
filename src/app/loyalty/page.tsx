import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/page-hero';
import { TIERS, WELCOME_POINTS, REFERRAL_POINTS, numberFmt } from '@/lib/loyalty';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export const metadata: Metadata = {
  title: 'نادي الجمال، برنامج الولاء',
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
  { title: 'عند التسجيل', points: `${WELCOME_POINTS} نقطة`, text: 'هدية ترحيب فور إنشاء حسابك.' },
  { title: 'مع كل زيارة', points: 'نقطة لكل دينار', text: 'تُضاف بعد إتمام الخدمة، وتزيد حسب عضويتك.' },
  { title: 'دعوة صديقة', points: `${REFERRAL_POINTS} نقطة`, text: 'عندما تزورنا صديقتك لأول مرة بكود الدعوة الخاص بك.' },
  { title: 'عيد ميلادك', points: 'هدية', text: 'أضيفي تاريخ ميلادك لنفاجئك بهدية خاصة.' },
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
        title="نادي الجمال"
        lead="اجمعي النقاط مع كل زيارة، ارتقي في العضوية، واستبدلي نقاطك بجلسات ومنتجات."
      >
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link href="/account/register" className="btn-primary">
            انضمي واحصلي على {WELCOME_POINTS} نقطة
          </Link>
          <Link href="/account/login" className="btn-ghost">
            لدي حساب
          </Link>
        </div>
      </PageHero>

      {/* How points are earned, Rows */}
      <section style={{ paddingBlock: 'var(--section-gap-s)' }}>
        <div className="container grid gap-12 lg:grid-cols-[4fr_8fr] lg:gap-16">
          <h2 className="text-section font-bold">أربع طرق لجمع النقاط</h2>
          <dl className="m-0 border-t border-ink">
            {ways.map((w) => (
              <div key={w.title} className="grid gap-2 border-b border-line py-7 md:grid-cols-[12rem_1fr] md:gap-8">
                <dt className="font-display text-title font-bold">{w.points}</dt>
                <dd className="m-0">
                  <span className="block font-semibold text-ink">{w.title}</span>
                  <span className="mt-1 block text-ink-soft">{w.text}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Tiers, a table on a change of paper */}
      <section className="bg-paper-2" style={{ paddingBlock: 'var(--section-gap-s)' }}>
        <div className="container">
          <h2 className="text-section font-bold">ثلاث عضويات</h2>
          <p className="lead mt-5 text-ink-soft">تُحتسب العضوية من مجموع ما جمعتِه منذ انضمامك، والاستبدال لا ينقصها.</p>
          <div className="mt-12 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-right">
              <caption className="sr-only">مستويات العضوية ومزاياها</caption>
              <thead>
                <tr className="text-sm text-ink-muted">
                  <th scope="col" className="pb-4 font-normal">العضوية</th>
                  <th scope="col" className="pb-4 font-normal">تبدأ من</th>
                  <th scope="col" className="pb-4 font-normal">المزايا</th>
                </tr>
              </thead>
              <tbody>
                {TIERS.map((t) => (
                  <tr key={t.id} className="border-t border-ink align-top">
                    <th scope="row" className="py-7 font-display text-title font-bold">{t.name}</th>
                    <td className="tabular py-7">{t.min === 0 ? 'التسجيل' : `${numberFmt.format(t.min)} نقطة`}</td>
                    <td className="py-7">
                      <ul className="m-0 list-none space-y-1 p-0 text-ink-soft">
                        {t.perks.map((p) => (
                          <li key={p}>{p}</li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Rewards, a price list in points */}
      <section style={{ paddingBlock: 'var(--section-gap-s)' }}>
        <div className="container grid gap-12 lg:grid-cols-[4fr_8fr] lg:gap-16">
          <div>
            <h2 className="text-section font-bold">المكافآت</h2>
            <p className="lead mt-5 text-ink-soft">تستبدلينها من حسابك، وتعرضين الكود في الاستقبال.</p>
          </div>
          <ul className="m-0 list-none border-t border-ink p-0">
            {rewards.map((r) => (
              <li key={r.title} className="grid grid-cols-[1fr_auto] items-baseline gap-6 border-b border-line py-7">
                <span>
                  <span className="block font-display text-title font-bold">{r.title}</span>
                  {r.description && <span className="mt-1 block text-ink-soft">{r.description}</span>}
                </span>
                <span className="tabular whitespace-nowrap text-lg font-semibold">{numberFmt.format(r.points_cost)} نقطة</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Questions and terms */}
      <section className="border-t border-line" style={{ paddingBlock: 'var(--section-gap-s)' }}>
        <div className="container grid gap-16 lg:grid-cols-2">
          <div>
            <h2 className="text-section font-bold">أسئلة شائعة</h2>
            <div className="mt-10 border-t border-ink">
              {faqs.map((f) => (
                <details key={f.q} className="group border-b border-line [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold">
                    {f.q}
                    <span className="text-xl text-ink-muted transition-transform duration-short group-open:rotate-45" aria-hidden="true">
                      +
                    </span>
                  </summary>
                  <p className="pb-6 text-ink-soft">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
          <div id="terms" className="scroll-mt-28">
            <h2 className="text-section font-bold">شروط البرنامج</h2>
            <ul className="m-0 mt-10 list-none border-t border-ink p-0 text-ink-soft">
              <li className="border-b border-line py-5">تُحتسب النقاط على المبلغ المدفوع فعلياً بعد أي خصم.</li>
              <li className="border-b border-line py-5">النقاط شخصية ولا يمكن تحويلها أو استبدالها نقداً.</li>
              <li className="border-b border-line py-5">يُستخدم كود المكافأة مرة واحدة فقط ويجب عرضه عند الزيارة.</li>
              <li className="border-b border-line py-5">مكافأة دعوة الصديقة تُمنح مرة واحدة لكل صديقة جديدة بعد زيارتها الأولى.</li>
              <li className="border-b border-line py-5">يحق للمركز تعديل المكافآت أو قيمة النقاط مع إشعار مسبق على هذه الصفحة.</li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
