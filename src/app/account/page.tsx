'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Gift, CalendarDays, History, Users, UserRound, LogOut, Copy, Check, Sparkles, Ticket, PartyPopper, MessageCircle,
} from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import MembershipCard from '@/components/membership-card';
import { supabase, friendlyError } from '@/lib/supabase';
import { normalizePhone, tierFor, nextTier, numberFmt, dateFmt, formatPhone, localToday, REFERRAL_POINTS, WELCOME_POINTS } from '@/lib/loyalty';
import { bookingStatus, formatSlot, type Booking } from '@/lib/booking';
import { services } from '@/data/services';
import { site } from '@/lib/site';
import GoogleWalletButton from '@/components/google-wallet-button';
import { syncWalletCard } from '@/lib/wallet-client';

interface Reward { id: string; title: string; description: string | null; points_cost: number }
interface Redemption { id: string; reward_title: string; points_cost: number; code: string; status: 'pending' | 'used' | 'cancelled'; created_at: string }
interface Txn { id: string; points: number; kind: string; description: string | null; created_at: string }

const TABS = [
  { id: 'rewards', label: 'المكافآت', icon: Gift },
  { id: 'bookings', label: 'حجوزاتي', icon: CalendarDays },
  { id: 'history', label: 'سجل النقاط', icon: History },
  { id: 'invite', label: 'ادعي صديقة', icon: Users },
  { id: 'profile', label: 'بياناتي', icon: UserRound },
] as const;
type TabId = (typeof TABS)[number]['id'];

const serviceTitle = (id: string) => services.find((s) => s.id === id)?.title ?? id;

function AccountDashboard() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, profile, loading, profileReady, refreshProfile, signOut } = useAuth();
  const [tab, setTab] = useState<TabId>('rewards');
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [txns, setTxns] = useState<Txn[]>([]);

  useEffect(() => {
    if (!loading && !user) router.replace('/account/login');
  }, [loading, user, router]);

  const load = useCallback(async () => {
    if (!user) return;
    const [r, red, b, t] = await Promise.all([
      supabase.from('rewards').select('id,title,description,points_cost').eq('active', true).order('points_cost'),
      supabase.from('redemptions').select('*').order('created_at', { ascending: false }),
      supabase.from('bookings').select('*').order('booking_date', { ascending: false }).limit(50),
      supabase.from('loyalty_transactions').select('*').order('created_at', { ascending: false }).limit(100),
    ]);
    setRewards((r.data as Reward[]) ?? []);
    setRedemptions((red.data as Redemption[]) ?? []);
    setBookings((b.data as Booking[]) ?? []);
    setTxns((t.data as Txn[]) ?? []);
  }, [user]);

  useEffect(() => {
    load();
    if (user && profile) syncWalletCard();
  }, [load, user, profile]);

  if (loading || !user || !profileReady) {
    return <div className="container py-24 text-center text-ink-muted">جارٍ التحميل…</div>;
  }

  if (!profile) return <CompleteProfile />;

  const tier = tierFor(profile.lifetime_points);
  const next = nextTier(profile.lifetime_points);
  const progress = next ? Math.min(100, ((profile.lifetime_points - tier.min) / (next.min - tier.min)) * 100) : 100;
  const upcoming = bookings.filter((b) => (b.status === 'pending' || b.status === 'confirmed') && b.booking_date >= localToday());
  const activeCodes = redemptions.filter((r) => r.status === 'pending');

  const reloadAll = async () => {
    await Promise.all([load(), refreshProfile()]);
  };

  return (
    <div className="container py-8 md:py-12">
      {params.get('welcome') && (
        <div className="mb-8 flex items-center gap-4 rounded-xl2 border border-brand-200 bg-brand-50 p-5">
          <PartyPopper className="h-8 w-8 shrink-0 text-brand-600" />
          <div>
            <p className="text-lg font-bold">أهلاً بكِ في نادي الجمال، {profile.full_name.split(' ')[0]}!</p>
            <p className="text-ink-soft">أضفنا {WELCOME_POINTS} نقطة هدية إلى رصيدك.</p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-ink-muted">مرحباً</p>
          <h1 className="text-3xl font-bold md:text-4xl">{profile.full_name}</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/booking" className="btn-primary btn-sm"><CalendarDays className="h-4 w-4" /> حجز جديد</Link>
          <button onClick={async () => { await signOut(); router.replace('/'); }} className="btn-ghost btn-sm">
            <LogOut className="h-4 w-4" /> خروج
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[400px_1fr]">
        <div className="space-y-3">
          <MembershipCard name={profile.full_name} points={profile.points} lifetimePoints={profile.lifetime_points} code={profile.referral_code} />
          <GoogleWalletButton />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="card p-6 sm:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold">العضوية {tier.name}</p>
              {next ? (
                <p className="text-sm text-ink-soft">
                  باقي <strong className="text-ink">{numberFmt.format(next.min - profile.lifetime_points)}</strong> نقطة للعضوية {next.name}
                </p>
              ) : (
                <p className="text-sm text-brand-700">وصلتِ لأعلى مستوى ✨</p>
              )}
            </div>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-blush">
              <div className="h-full rounded-full bg-gradient-to-l from-brand-500 to-gold" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-3 text-sm text-ink-muted">تكسبين {tier.multiplier}× نقطة لكل دينار. {tier.perks.slice(1).join('، ')}</p>
          </div>
          <Stat icon={CalendarDays} label="مواعيد قادمة" value={upcoming.length} onClick={() => setTab('bookings')} />
          <Stat icon={Ticket} label="أكواد جاهزة للاستخدام" value={activeCodes.length} onClick={() => setTab('rewards')} />
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-10 -mx-4 overflow-x-auto px-4">
        <div role="tablist" className="flex w-max gap-1 rounded-full border border-line bg-white p-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                tab === id ? 'bg-brand-600 text-white' : 'text-ink-soft hover:bg-blush'
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {tab === 'rewards' && (
          <RewardsTab rewards={rewards} redemptions={redemptions} balance={profile.points} onChange={reloadAll} />
        )}
        {tab === 'bookings' && <BookingsTab bookings={bookings} onChange={load} />}
        {tab === 'history' && <HistoryTab txns={txns} />}
        {tab === 'invite' && <InviteTab code={profile.referral_code} />}
        {tab === 'profile' && <ProfileTab onSaved={refreshProfile} />}
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value, onClick }: { icon: typeof Gift; label: string; value: number; onClick: () => void }) {
  return (
    <button onClick={onClick} className="card flex items-center gap-4 p-5 text-right transition hover:shadow-lift">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blush text-brand-600"><Icon className="h-5 w-5" /></span>
      <span>
        <span className="block font-display text-3xl font-bold">{numberFmt.format(value)}</span>
        <span className="text-sm text-ink-soft">{label}</span>
      </span>
    </button>
  );
}

function RewardsTab({ rewards, redemptions, balance, onChange }: {
  rewards: Reward[]; redemptions: Redemption[]; balance: number; onChange: () => Promise<void>;
}) {
  const [confirming, setConfirming] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function redeem(id: string) {
    setBusy(true);
    setMsg(null);
    const { data, error } = await supabase.rpc('redeem_reward', { p_reward: id });
    setBusy(false);
    setConfirming(null);
    if (error) return setMsg({ ok: false, text: friendlyError(error) });
    setMsg({ ok: true, text: `تم! كود مكافأتك: ${(data as Redemption).code} ، اعرضيه في المركز عند زيارتك.` });
    await onChange();
    syncWalletCard();
  }

  return (
    <div className="space-y-8">
      {msg && <p className={msg.ok ? 'alert-ok' : 'alert-error'} role="status">{msg.text}</p>}

      {redemptions.some((r) => r.status === 'pending') && (
        <div>
          <h2 className="text-xl font-bold">أكوادك الجاهزة</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {redemptions.filter((r) => r.status === 'pending').map((r) => (
              <div key={r.id} className="relative overflow-hidden rounded-xl2 border-2 border-dashed border-brand-300 bg-brand-50 p-5">
                <p className="font-bold">{r.reward_title}</p>
                <p dir="ltr" className="mt-3 text-right font-mono text-2xl font-bold text-brand-700">{r.code}</p>
                <p className="mt-2 text-xs text-ink-muted">اعرضي هذا الكود في الاستقبال، {dateFmt.format(new Date(r.created_at))}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-xl font-bold">استبدلي نقاطك</h2>
        {rewards.length === 0 ? (
          <p className="mt-4 text-ink-muted">لا توجد مكافآت متاحة حالياً.</p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rewards.map((r) => {
              const can = balance >= r.points_cost;
              const pct = Math.min(100, (balance / r.points_cost) * 100);
              return (
                <div key={r.id} className="card flex flex-col p-6">
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold-light text-gold"><Gift className="h-5 w-5" /></span>
                    <span className="chip bg-blush text-brand-800">{numberFmt.format(r.points_cost)} نقطة</span>
                  </div>
                  <p className="mt-4 text-lg font-bold">{r.title}</p>
                  {r.description && <p className="mt-1 flex-1 text-sm leading-6 text-ink-soft">{r.description}</p>}
                  {!can && (
                    <div className="mt-4">
                      <div className="h-1.5 overflow-hidden rounded-full bg-blush">
                        <div className="h-full bg-brand-400" style={{ width: `${pct}%` }} />
                      </div>
                      <p className="mt-1.5 text-xs text-ink-muted">باقي {numberFmt.format(r.points_cost - balance)} نقطة</p>
                    </div>
                  )}
                  {can && confirming !== r.id && (
                    <button className="btn-primary btn-sm mt-5" onClick={() => setConfirming(r.id)}>استبدال</button>
                  )}
                  {confirming === r.id && (
                    <div className="mt-5 flex gap-2">
                      <button className="btn-primary btn-sm flex-1" disabled={busy} onClick={() => redeem(r.id)}>
                        {busy ? '…' : `تأكيد (−${r.points_cost})`}
                      </button>
                      <button className="btn-ghost btn-sm" onClick={() => setConfirming(null)}>إلغاء</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {redemptions.some((r) => r.status !== 'pending') && (
        <div>
          <h2 className="text-lg font-bold text-ink-soft">مكافآت سابقة</h2>
          <ul className="mt-3 divide-y divide-line rounded-xl2 border border-line bg-white">
            {redemptions.filter((r) => r.status !== 'pending').map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                <span>{r.reward_title}</span>
                <span className="text-ink-muted">{r.status === 'used' ? 'تم الاستخدام' : 'ملغاة'}، {dateFmt.format(new Date(r.created_at))}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function BookingsTab({ bookings, onChange }: { bookings: Booking[]; onChange: () => Promise<void> }) {
  const [error, setError] = useState<string | null>(null);
  async function cancel(id: string) {
    if (!window.confirm('هل تريدين إلغاء هذا الموعد؟')) return;
    const { error: err } = await supabase.rpc('cancel_my_booking', { p_booking: id });
    if (err) return setError(friendlyError(err));
    await onChange();
  }
  if (bookings.length === 0) {
    return (
      <div className="card p-10 text-center">
        <p className="text-lg">لا توجد حجوزات بعد.</p>
        <Link href="/booking" className="btn-primary mt-5">احجزي موعدك الأول</Link>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {error && <p className="alert-error">{error}</p>}
      {bookings.map((b) => {
        const st = bookingStatus[b.status] ?? bookingStatus.pending;
        return (
          <div key={b.id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="flex items-center gap-4">
              <div className="flex w-16 flex-col items-center rounded-xl bg-blush py-2">
                <span className="text-xs text-ink-muted">{new Date(b.booking_date + 'T00:00').toLocaleDateString('ar-LY', { month: 'short' })}</span>
                <span className="font-display text-2xl font-bold">{new Date(b.booking_date + 'T00:00').getDate()}</span>
              </div>
              <div>
                <p className="font-bold">{(b.service_ids ?? []).map(serviceTitle).join('، ') || 'موعد'}</p>
                <p className="text-sm text-ink-soft">
                  {new Date(b.booking_date + 'T00:00').toLocaleDateString('ar-LY', { weekday: 'long' })}، {formatSlot(b.booking_time)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {b.status === 'completed' && b.points_awarded > 0 && (
                <span className="chip bg-gold-light text-ink"><Sparkles className="h-3.5 w-3.5 text-gold" /> +{numberFmt.format(b.points_awarded)}</span>
              )}
              <span className={`chip ${st.cls}`}>{st.label}</span>
              {(b.status === 'pending' || b.status === 'confirmed') && (
                <button onClick={() => cancel(b.id)} className="text-sm font-semibold text-ink-muted hover:text-error">إلغاء</button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

const kindLabel: Record<string, string> = {
  welcome: 'هدية الترحيب', visit: 'زيارة', referral: 'دعوة صديقة', redeem: 'استبدال', refund: 'استرجاع', adjust: 'تعديل',
};

function HistoryTab({ txns }: { txns: Txn[] }) {
  if (txns.length === 0) return <p className="card p-10 text-center text-ink-muted">لا توجد حركات بعد.</p>;
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-xl2 border border-line bg-white">
      {txns.map((t) => (
        <li key={t.id} className="flex items-center justify-between gap-4 px-5 py-4">
          <div>
            <p className="font-semibold">{t.description || kindLabel[t.kind]}</p>
            <p className="text-sm text-ink-muted">{kindLabel[t.kind]}، {dateFmt.format(new Date(t.created_at))}</p>
          </div>
          <span dir="ltr" className={`font-display text-lg font-bold ${t.points >= 0 ? 'text-[color:var(--status-done-ink)]' : 'text-brand-700'}`}>
            {t.points >= 0 ? '+' : ''}{numberFmt.format(t.points)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function InviteTab({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const link = `${typeof window !== 'undefined' ? window.location.origin : site.url}/account/register?ref=${code}`;
  const message = `انضمي لنادي الجمال في مركز منال الجمال واحصلي على ${WELCOME_POINTS} نقطة هدية 🌸\n${link}`;
  return (
    <div className="card grid gap-8 p-7 md:grid-cols-2 md:p-10">
      <div>
        <h2 className="text-2xl font-bold">ادعي صديقاتك، واكسبي معاً</h2>
        <p className="mt-3 leading-8 text-ink-soft">
          صديقتك تحصل على {WELCOME_POINTS} نقطة عند التسجيل بكودك، وأنتِ تحصلين على <strong className="text-ink">{REFERRAL_POINTS} نقطة</strong> بعد زيارتها الأولى.
        </p>
      </div>
      <div className="space-y-3">
        <p className="text-sm text-ink-muted">كود الدعوة الخاص بك</p>
        <p dir="ltr" className="rounded-xl bg-blush py-4 text-center font-mono text-3xl font-bold text-brand-700">{code}</p>
        <div className="flex gap-2">
          <button
            className="btn-outline btn-sm flex-1"
            onClick={async () => {
              try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
            }}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? 'تم النسخ' : 'نسخ الرابط'}
          </button>
          <a className="btn btn-sm flex-1 bg-whatsapp text-whatsapp-ink hover:bg-brand-50" target="_blank" rel="noopener noreferrer"
            href={`https://wa.me/?text=${encodeURIComponent(message)}`}>
            <MessageCircle className="h-4 w-4" /> مشاركة واتساب
          </a>
        </div>
      </div>
    </div>
  );
}

function ProfileTab({ onSaved }: { onSaved: () => Promise<void> }) {
  const { profile } = useAuth();
  const [name, setName] = useState(profile?.full_name ?? '');
  const [birthday, setBirthday] = useState(profile?.birthday ?? '');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  if (!profile) return null;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.from('profiles').update({ full_name: name.trim(), birthday: birthday || null }).eq('id', profile!.id);
    setBusy(false);
    if (error) return setMsg({ ok: false, text: friendlyError(error) });
    setMsg({ ok: true, text: 'تم حفظ بياناتك.' });
    await onSaved();
  }

  return (
    <form onSubmit={save} className="card max-w-xl space-y-5 p-7">
      <div>
        <label htmlFor="pname" className="field-label">الاسم</label>
        <input id="pname" className="field" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <label className="field-label">رقم الهاتف</label>
        <p dir="ltr" className="field bg-cream text-right text-ink-soft">{formatPhone(profile.phone)}</p>
      </div>
      <div>
        <label htmlFor="bday" className="field-label">تاريخ الميلاد <span className="font-normal text-ink-muted">(لنرسل لكِ هدية عيد ميلادك)</span></label>
        <input id="bday" type="date" className="field" value={birthday} onChange={(e) => setBirthday(e.target.value)} />
      </div>
      {msg && <p className={msg.ok ? 'alert-ok' : 'alert-error'}>{msg.text}</p>}
      <button className="btn-primary" disabled={busy}>{busy ? 'جارٍ الحفظ…' : 'حفظ'}</button>
      <p className="text-sm text-ink-muted">عضوة منذ {dateFmt.format(new Date(profile.created_at))}</p>
    </form>
  );
}

export default function AccountPage() {
  return (
    <Suspense>
      <AccountDashboard />
    </Suspense>
  );
}

/** A Google account arrives without a phone number: finish the membership here. */
function CompleteProfile() {
  const router = useRouter();
  const { user, refreshProfile, signOut } = useAuth();
  const meta = (user?.user_metadata ?? {}) as { full_name?: string; name?: string };
  const [name, setName] = useState(meta.full_name ?? meta.name ?? '');
  const [phone, setPhone] = useState('');
  const [referral, setReferral] = useState('');
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const normalized = normalizePhone(phone);
    if (name.trim().length < 2) return setError('اكتبي اسمك.');
    if (!normalized) return setError('رقم الهاتف غير صحيح. مثال: 0924275555');
    if (!agree) return setError('يرجى الموافقة على شروط نادي الجمال.');
    setBusy(true);
    const { error: err } = await supabase.rpc('complete_profile', {
      p_full_name: name.trim(),
      p_phone: normalized,
      p_referral_code: referral.trim() || null,
    });
    setBusy(false);
    if (err) return setError(friendlyError(err));
    await refreshProfile();
    router.replace('/account?welcome=1');
  }

  return (
    <section className="container max-w-xl py-12 md:py-20">
      <h1 className="text-display-s font-bold">خطوة أخيرة</h1>
      <p className="lead mt-4 text-ink-soft">
        أضيفي رقم هاتفك لنربط حجوزاتك ونقاطك بحسابك، واستلمي {WELCOME_POINTS} نقطة هدية الترحيب.
      </p>
      {user?.email && <p className="mt-3 text-sm text-ink-muted">الحساب: <span dir="ltr">{user.email}</span></p>}
      <form onSubmit={submit} className="mt-10 space-y-5" noValidate>
        <div>
          <label htmlFor="cp-name" className="field-label">الاسم الكامل</label>
          <input id="cp-name" className="field" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="cp-phone" className="field-label">رقم الهاتف</label>
          <input id="cp-phone" className="field text-left" dir="ltr" inputMode="tel" autoComplete="tel" placeholder="092 427 5555"
            value={phone} onChange={(e) => setPhone(e.target.value)} required />
          <p className="mt-1.5 text-xs text-ink-muted">استخدمي نفس الرقم الذي تحجزين به لتُضاف نقاطك تلقائياً.</p>
        </div>
        <div>
          <label htmlFor="cp-ref" className="field-label">
            كود الدعوة <span className="font-normal text-ink-muted">(اختياري)</span>
          </label>
          <input id="cp-ref" className="field text-left font-mono" dir="ltr" maxLength={6}
            value={referral} onChange={(e) => setReferral(e.target.value.toUpperCase())} />
        </div>
        <label className="flex items-start gap-3 text-sm text-ink-soft">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-4 w-4 accent-brand-600" />
          <span>
            أوافق على{' '}
            <Link href="/loyalty#terms" className="whitespace-nowrap font-semibold text-brand-700 hover:underline" target="_blank">شروط نادي الجمال</Link>{' '}
            وعلى تواصل المركز معي بخصوص مواعيدي وعروضي.
          </span>
        </label>
        {error && <p className="alert-error" role="alert">{error}</p>}
        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy ? 'جارٍ الحفظ…' : `إكمال العضوية واستلام ${WELCOME_POINTS} نقطة`}
        </button>
        <button type="button" className="btn-ghost w-full" onClick={async () => { await signOut(); router.replace('/'); }}>
          تسجيل الخروج
        </button>
      </form>
    </section>
  );
}
