'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Check, CalendarCheck2, Sparkles, Gift } from 'lucide-react';
import { services } from '@/data/services';
import { supabase, friendlyError } from '@/lib/supabase';
import { useAuth } from '@/components/auth-provider';
import { normalizePhone, formatPhone, pointsFor, tierFor, WELCOME_POINTS, numberFmt } from '@/lib/loyalty';
import { site } from '@/lib/site';
import { formatSlot } from '@/lib/booking';

const TIME_SLOTS = [
  '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
];

function isoDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function BookingForm() {
  const params = useSearchParams();
  const { user, profile } = useAuth();

  const [selected, setSelected] = useState<string[]>(() => {
    const s = params.get('service');
    return s && services.some((x) => x.id === s) ? [s] : [];
  });
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (profile) {
      setName((n) => n || profile.full_name);
      setPhone((p) => p || formatPhone(profile.phone));
    }
  }, [profile]);

  const days = useMemo(() => {
    const out: Date[] = [];
    const d = new Date();
    for (let i = 1; out.length < 14; i++) {
      const day = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i);
      out.push(day);
    }
    return out;
  }, []);

  const total = services.filter((s) => selected.includes(s.id)).reduce((sum, s) => sum + s.price, 0);
  const lifetime = profile?.lifetime_points ?? 0;
  const estPoints = pointsFor(total, lifetime);

  const toggle = (id: string) =>
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const normalized = normalizePhone(phone);
    if (selected.length === 0) return setError('اختاري خدمة واحدة على الأقل.');
    if (!date || !time) return setError('اختاري اليوم والوقت المناسبين.');
    if (name.trim().length < 2) return setError('اكتبي اسمك.');
    if (!normalized) return setError('رقم الهاتف غير صحيح. مثال: 0924275555');

    setSubmitting(true);
    const { error: err } = await supabase.from('bookings').insert({
      customer_name: name.trim(),
      phone_number: normalized,
      booking_date: date,
      booking_time: time,
      service_ids: selected,
      notes: notes.trim() || null,
    });
    setSubmitting(false);
    if (err) return setError(friendlyError(err));
    setDone(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (done) {
    return (
      <div className="card mx-auto max-w-xl p-8 text-center md:p-12">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-paper text-success">
          <CalendarCheck2 className="h-8 w-8" />
        </span>
        <h2 className="mt-6 text-3xl font-bold">تم استلام طلب الحجز</h2>
        <p className="mt-3 text-lg leading-8 text-ink-soft">
          موعدك المطلوب يوم{' '}
          <strong className="text-ink">
            {new Date(date + 'T00:00').toLocaleDateString('ar-LY', { weekday: 'long', day: 'numeric', month: 'long' })}
          </strong>{' '}
          الساعة <strong className="text-ink">{formatSlot(time)}</strong>. سنتواصل معكِ قريباً لتأكيده.
        </p>
        {user ? (
          <>
            <p className="mt-6 rounded-xl bg-gold-light px-4 py-3 text-ink">
              <Sparkles className="ml-1 inline h-4 w-4 text-gold" />
              ستُضاف حوالي <strong>{numberFmt.format(estPoints)}</strong> نقطة إلى حسابك بعد الزيارة.
            </p>
            <Link href="/account" className="btn-primary mt-6">
              عرض حجوزاتي
            </Link>
          </>
        ) : (
          <div className="mt-8 rounded-xl2 border border-brand-200 bg-brand-50 p-6 text-right">
            <p className="flex items-center gap-2 text-lg font-bold">
              <Gift className="h-5 w-5 text-brand-600" /> لا تفوّتي نقاط هذه الزيارة!
            </p>
            <p className="mt-2 leading-7 text-ink-soft">
              أنشئي حسابك بنفس رقم الهاتف وستُضاف نقاط هذا الحجز تلقائياً، بالإضافة إلى {WELCOME_POINTS} نقطة هدية الترحيب.
            </p>
            <Link href={`/account/register?phone=${encodeURIComponent(phone)}&name=${encodeURIComponent(name)}`} className="btn-primary mt-4">
              إنشاء حساب مجاني
            </Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_360px]" noValidate>
      <div className="min-w-0 space-y-8">
        {/* 1. Services */}
        <fieldset className="card min-w-0 p-6 md:p-8">
          <legend className="sr-only">الخدمات</legend>
          <StepTitle n={1} title="اختاري الخدمة" hint="يمكنك اختيار أكثر من خدمة" />
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {services.map((s) => {
              const on = selected.includes(s.id);
              return (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => toggle(s.id)}
                  aria-pressed={on}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-right transition-colors duration-short ${
                    on ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-100' : 'border-line bg-white hover:border-brand-300'
                  }`}
                >
                  <span>
                    <span className="block font-semibold">{s.title}</span>
                    <span className="text-sm text-ink-muted">
                      {s.duration}، {s.price} د.ل
                    </span>
                  </span>
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                      on ? 'border-brand-600 bg-brand-600 text-white' : 'border-line'
                    }`}
                  >
                    {on && <Check className="h-4 w-4" />}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* 2. Date & time */}
        <fieldset className="card min-w-0 p-6 md:p-8">
          <legend className="sr-only">الموعد</legend>
          <StepTitle n={2} title="اختاري اليوم والوقت" />
          <div className="-mx-1 mt-5 flex gap-2 overflow-x-auto px-1 pb-2">
            {days.map((d) => {
              const v = isoDate(d);
              const on = v === date;
              return (
                <button
                  type="button"
                  key={v}
                  onClick={() => setDate(v)}
                  aria-pressed={on}
                  className={`flex w-[4.5rem] shrink-0 flex-col items-center rounded-xl border py-3 transition-colors duration-short ${
                    on ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white hover:border-brand-300'
                  }`}
                >
                  <span className={`text-xs ${on ? 'text-accent-ink' : 'text-ink-muted'}`}>
                    {d.toLocaleDateString('ar-LY', { weekday: 'short' })}
                  </span>
                  <span className="text-xl font-bold">{d.getDate()}</span>
                  <span className={`text-xs ${on ? 'text-accent-ink' : 'text-ink-muted'}`}>
                    {d.toLocaleDateString('ar-LY', { month: 'short' })}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2 min-[400px]:grid-cols-3 sm:grid-cols-4">
            {TIME_SLOTS.map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => setTime(t)}
                aria-pressed={t === time}
                className={`whitespace-nowrap rounded-xl border px-2 py-2.5 text-sm font-medium transition-colors duration-short ${
                  t === time ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white hover:border-brand-300'
                }`}
              >
                {formatSlot(t)}
              </button>
            ))}
          </div>
        </fieldset>

        {/* 3. Details */}
        <fieldset className="card min-w-0 p-6 md:p-8">
          <legend className="sr-only">بياناتك</legend>
          <StepTitle n={3} title="بياناتك" />
          {!user && (
            <p className="mt-3 text-sm text-ink-soft">
              لديكِ حساب؟{' '}
              <Link href="/account/login?next=/booking" className="font-semibold text-brand-700 hover:underline">
                سجّلي الدخول
              </Link>{' '}
              لتُحتسب النقاط تلقائياً.
            </p>
          )}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="field-label">الاسم</label>
              <input id="name" className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
            </div>
            <div>
              <label htmlFor="phone" className="field-label">رقم الهاتف</label>
              <input
                id="phone"
                className="field text-left"
                dir="ltr"
                inputMode="tel"
                placeholder="092 427 5555"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="notes" className="field-label">
                ملاحظات <span className="font-normal text-ink-muted">(اختياري)</span>
              </label>
              <textarea id="notes" rows={3} className="field" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </div>
        </fieldset>
      </div>

      {/* Summary */}
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="card p-6">
          <h3 className="text-xl font-bold">ملخص الحجز</h3>
          {selected.length === 0 ? (
            <p className="mt-4 text-ink-muted">لم تختاري أي خدمة بعد.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {services
                .filter((s) => selected.includes(s.id))
                .map((s) => (
                  <li key={s.id} className="flex justify-between gap-2">
                    <span>{s.title}</span>
                    <span className="text-ink-soft">{s.price} د.ل</span>
                  </li>
                ))}
            </ul>
          )}
          <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm text-ink-soft">
            <p className="flex justify-between">
              <span>الموعد</span>
              <span className="text-ink">
                {date ? new Date(date + 'T00:00').toLocaleDateString('ar-LY', { weekday: 'short', day: 'numeric', month: 'short' }) : 'لم يُحدد'}
                {time && `، ${formatSlot(time)}`}
              </span>
            </p>
            <p className="flex justify-between text-base font-bold text-ink">
              <span>الإجمالي التقريبي</span>
              <span>{total} د.ل</span>
            </p>
          </div>
          {total > 0 && (
            <p className="mt-4 flex items-center gap-2 rounded-xl bg-gold-light px-3 py-2.5 text-sm text-ink">
              <Sparkles className="h-4 w-4 shrink-0 text-gold" />
              {user
                ? `ستكسبين حوالي ${numberFmt.format(estPoints)} نقطة (عضوية ${tierFor(lifetime).name})`
                : `ستكسبين ${numberFmt.format(estPoints)} نقطة إن كان لديك حساب`}
            </p>
          )}
          {error && <p className="alert-error mt-4" role="alert">{error}</p>}
          <button type="submit" className="btn-primary mt-5 w-full" disabled={submitting}>
            {submitting ? 'جارٍ الإرسال…' : 'تأكيد طلب الحجز'}
          </button>
          <p className="mt-3 text-center text-xs text-ink-muted">
            أو احجزي عبر{' '}
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700">
              واتساب
            </a>
          </p>
        </div>
      </aside>
    </form>
  );
}

function StepTitle({ n, title, hint }: { n: number; title: string; hint?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">{n}</span>
      <div>
        <h2 className="text-xl font-bold">{title}</h2>
        {hint && <p className="text-sm text-ink-muted">{hint}</p>}
      </div>
    </div>
  );
}
