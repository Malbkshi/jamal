'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  CalendarDays, Users, Ticket, Gift, LogOut, Search, Check, X, Sparkles, MessageCircle, Plus, Save, ExternalLink, UserCheck,
} from 'lucide-react';
import { supabase, friendlyError, isSupabaseConfigured } from '@/lib/supabase';
import { bookingStatus, formatSlot, type Booking, type BookingStatus } from '@/lib/booking';
import { tierFor, numberFmt, dateFmt, formatPhone, pointsFor, localToday as today } from '@/lib/loyalty';
import { services } from '@/data/services';
import { syncWalletCard } from '@/lib/wallet-client';

interface Profile { id: string; full_name: string; phone: string; points: number; lifetime_points: number; referral_code: string; birthday: string | null; created_at: string }
interface Redemption { id: string; profile_id: string; reward_title: string; points_cost: number; code: string; status: 'pending' | 'used' | 'cancelled'; created_at: string; used_at: string | null; profiles: { full_name: string; phone: string } | null }
interface Reward { id: string; title: string; description: string | null; points_cost: number; active: boolean; sort_order: number }
interface Txn { id: string; points: number; kind: string; description: string | null; created_at: string }

const TABS = [
  { id: 'bookings', label: 'الحجوزات', icon: CalendarDays },
  { id: 'customers', label: 'العميلات', icon: Users },
  { id: 'codes', label: 'أكواد المكافآت', icon: Ticket },
  { id: 'rewards', label: 'المكافآت', icon: Gift },
] as const;
type TabId = (typeof TABS)[number]['id'];

const serviceTitle = (id: string) => services.find((s) => s.id === id)?.title ?? id;
const waLink = (phone: string) => `https://wa.me/${phone.replace(/\D/g, '')}`;

export default function AdminPage() {
  const router = useRouter();
  const [state, setState] = useState<'checking' | 'ok' | 'denied'>('checking');
  const [tab, setTab] = useState<TabId>('bookings');
  const [stats, setStats] = useState({ today: 0, pending: 0, members: 0, codes: 0 });

  useEffect(() => {
    (async () => {
      if (!isSupabaseConfigured) return setState('denied');
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return router.replace('/admin/login');
      const { data } = await supabase.rpc('is_admin');
      if (!data) return router.replace('/admin/login');
      setState('ok');
    })();
  }, [router]);

  const loadStats = useCallback(async () => {
    const count = (q: PromiseLike<{ count: number | null }>) => q.then((r) => r.count ?? 0);
    const [t, p, m, c] = await Promise.all([
      count(supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('booking_date', today()).neq('status', 'cancelled')),
      count(supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('status', 'pending')),
      count(supabase.from('profiles').select('id', { count: 'exact', head: true })),
      count(supabase.from('redemptions').select('id', { count: 'exact', head: true }).eq('status', 'pending')),
    ]);
    setStats({ today: t, pending: p, members: m, codes: c });
  }, []);

  useEffect(() => {
    if (state === 'ok') loadStats();
  }, [state, loadStats]);

  if (state !== 'ok') {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center text-ink-muted">
        {state === 'denied' ? 'لوحة الإدارة تحتاج إلى ربط الموقع بقاعدة البيانات (Supabase).' : 'جارٍ التحقق…'}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <header className="sticky top-0 z-30 border-b border-line bg-paper">
        <div className="container flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/images/logo.png" alt="" width={1133} height={952} className="h-10 w-auto" />
            <span className="font-display text-lg font-bold">لوحة الإدارة</span>
          </Link>
          <button className="btn-ghost btn-sm" onClick={async () => { await supabase.auth.signOut(); router.replace('/admin/login'); }}>
            <LogOut className="h-4 w-4" /> خروج
          </button>
        </div>
      </header>

      <div className="container py-8">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard label="مواعيد اليوم" value={stats.today} />
          <StatCard label="بانتظار التأكيد" value={stats.pending} highlight={stats.pending > 0} />
          <StatCard label="عضوات نادي الجمال" value={stats.members} />
          <StatCard label="أكواد غير مستخدمة" value={stats.codes} />
        </div>

        <div className="mt-8 -mx-4 overflow-x-auto px-4">
          <div role="tablist" className="flex w-max gap-1 rounded-full border border-line bg-white p-1">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${tab === id ? 'bg-ink text-white' : 'text-ink-soft hover:bg-blush'}`}>
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          {tab === 'bookings' && <BookingsAdmin onChange={loadStats} />}
          {tab === 'customers' && <CustomersAdmin />}
          {tab === 'codes' && <CodesAdmin onChange={loadStats} />}
          {tab === 'rewards' && <RewardsAdmin />}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className={`card p-5 ${highlight ? 'border-accent bg-brand-50' : ''}`}>
      <p className="font-display text-3xl font-bold">{numberFmt.format(value)}</p>
      <p className="text-sm text-ink-soft">{label}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Bookings                                                            */
/* ------------------------------------------------------------------ */

type BookingFilter = 'upcoming' | 'pending' | 'today' | 'completed' | 'all';

function BookingsAdmin({ onChange }: { onChange: () => void }) {
  const [filter, setFilter] = useState<BookingFilter>('upcoming');
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState<Booking[]>([]);
  const [members, setMembers] = useState<Record<string, Profile>>({});
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    let q = supabase.from('bookings').select('*').limit(200);
    if (filter === 'upcoming') q = q.gte('booking_date', today()).in('status', ['pending', 'confirmed']).order('booking_date').order('booking_time');
    else if (filter === 'pending') q = q.eq('status', 'pending').order('booking_date');
    else if (filter === 'today') q = q.eq('booking_date', today()).order('booking_time');
    else if (filter === 'completed') q = q.eq('status', 'completed').order('completed_at', { ascending: false });
    else q = q.order('created_at', { ascending: false });
    const { data } = await q;
    const list = (data as Booking[]) ?? [];
    setRows(list);
    const ids = Array.from(new Set(list.map((b) => b.user_id).filter(Boolean))) as string[];
    if (ids.length) {
      const { data: profs } = await supabase.from('profiles').select('*').in('id', ids);
      setMembers(Object.fromEntries(((profs as Profile[]) ?? []).map((p) => [p.id, p])));
    }
    setLoading(false);
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const shown = useMemo(() => {
    const q = query.trim();
    if (!q) return rows;
    return rows.filter((b) => b.customer_name.includes(q) || b.phone_number.includes(q.replace(/\D/g, '') || '§'));
  }, [rows, query]);

  async function setStatus(id: string, status: BookingStatus) {
    const { error } = await supabase.from('bookings').update({ status }).eq('id', id);
    if (error) return setMsg({ ok: false, text: friendlyError(error) });
    await load();
    onChange();
  }

  async function complete(b: Booking) {
    const value = Number(amount);
    if (!Number.isFinite(value) || value < 0) return setMsg({ ok: false, text: 'أدخلي المبلغ المدفوع بشكل صحيح.' });
    const { data, error } = await supabase.rpc('complete_booking', { p_booking: b.id, p_amount: value });
    if (error) return setMsg({ ok: false, text: friendlyError(error) });
    setMsg({
      ok: true,
      text: data ? `تم إكمال الحجز وإضافة ${numberFmt.format(data as number)} نقطة لـ ${b.customer_name}.` : `تم إكمال الحجز. ${b.customer_name} ليست عضوة في نادي الجمال بعد، فلم تُضف نقاط.`,
    });
    setCompleting(null);
    if (data && b.user_id) syncWalletCard(b.user_id);
    await load();
    onChange();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {([['upcoming', 'القادمة'], ['pending', 'بانتظار التأكيد'], ['today', 'اليوم'], ['completed', 'المكتملة'], ['all', 'الكل']] as const).map(([id, label]) => (
            <button key={id} onClick={() => setFilter(id)}
              className={`chip px-4 py-2 text-sm ${filter === id ? 'bg-brand-600 text-white' : 'bg-white text-ink-soft border border-line'}`}>
              {label}
            </button>
          ))}
        </div>
        <SearchBox value={query} onChange={setQuery} placeholder="بحث بالاسم أو الهاتف" />
      </div>

      {msg && <p className={msg.ok ? 'alert-ok' : 'alert-error'}>{msg.text}</p>}

      {loading ? (
        <p className="py-10 text-center text-ink-muted">جارٍ التحميل…</p>
      ) : shown.length === 0 ? (
        <p className="card py-12 text-center text-ink-muted">لا توجد حجوزات.</p>
      ) : (
        <div className="space-y-3">
          {shown.map((b) => {
            const st = bookingStatus[b.status] ?? bookingStatus.pending;
            const member = b.user_id ? members[b.user_id] : undefined;
            const open = b.status === 'pending' || b.status === 'confirmed';
            return (
              <div key={b.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-lg font-bold">{b.customer_name}</p>
                      <span className={`chip ${st.cls}`}>{st.label}</span>
                      {member && (
                        <span className={`chip ${tierFor(member.lifetime_points).badge}`}>
                          <UserCheck className="h-3.5 w-3.5" /> عضوة {tierFor(member.lifetime_points).name}، {numberFmt.format(member.points)} نقطة
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-ink-soft">
                      <a href={waLink(b.phone_number)} target="_blank" rel="noopener noreferrer" dir="ltr" className="inline-flex items-center gap-1 font-medium text-[color:var(--status-done-ink)] hover:underline">
                        <MessageCircle className="h-3.5 w-3.5" /> {formatPhone(b.phone_number)}
                      </a>
                    </p>
                    <p className="mt-2">{(b.service_ids ?? []).map(serviceTitle).join('، ') || 'لا توجد خدمات'}</p>
                    {b.notes && <p className="mt-1 text-sm text-ink-muted">ملاحظة: {b.notes}</p>}
                  </div>
                  <div className="text-left">
                    <p className="font-bold">{new Date(b.booking_date + 'T00:00').toLocaleDateString('ar-LY', { weekday: 'short', day: 'numeric', month: 'short' })}</p>
                    <p className="text-sm text-ink-soft">{formatSlot(b.booking_time)}</p>
                    {b.status === 'completed' ? (
                      <p className="mt-1 text-sm text-ink-soft">دفعت {b.amount_paid} د.ل، <span className="text-gold">+{b.points_awarded} نقطة</span></p>
                    ) : (
                      b.estimated_price != null && <p className="mt-1 text-sm text-ink-muted">تقريباً {b.estimated_price} د.ل</p>
                    )}
                  </div>
                </div>

                {open && completing !== b.id && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                    {b.status === 'pending' && (
                      <button className="btn-outline btn-sm" onClick={() => setStatus(b.id, 'confirmed')}><Check className="h-4 w-4" /> تأكيد الموعد</button>
                    )}
                    <button className="btn-primary btn-sm" onClick={() => { setCompleting(b.id); setAmount(String(b.estimated_price ?? '')); setMsg(null); }}>
                      <Sparkles className="h-4 w-4" /> تمت الزيارة
                    </button>
                    <button className="btn-ghost btn-sm text-error" onClick={() => { if (confirm('إلغاء هذا الحجز؟')) setStatus(b.id, 'cancelled'); }}>
                      <X className="h-4 w-4" /> إلغاء
                    </button>
                  </div>
                )}

                {completing === b.id && (
                  <div className="mt-4 flex flex-wrap items-end gap-3 rounded-xl bg-cream p-4">
                    <div>
                      <label className="field-label" htmlFor={`amt-${b.id}`}>المبلغ المدفوع (د.ل)</label>
                      <input id={`amt-${b.id}`} type="number" min={0} inputMode="decimal" className="field w-40" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
                    </div>
                    <p className="pb-3 text-sm text-ink-soft">
                      {member
                        ? `ستحصل على ${numberFmt.format(pointsFor(Number(amount) || 0, member.lifetime_points))} نقطة`
                        : 'ليست عضوة، لن تُضاف نقاط (ستُربط تلقائياً إذا كان رقمها مسجلاً)'}
                    </p>
                    <div className="flex gap-2 pb-0.5">
                      <button className="btn-primary btn-sm" onClick={() => complete(b)}>تأكيد</button>
                      <button className="btn-ghost btn-sm" onClick={() => setCompleting(null)}>تراجع</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative w-full sm:w-72">
      <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
      <input className="field py-2.5 pr-10" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Customers                                                           */
/* ------------------------------------------------------------------ */

function CustomersAdmin() {
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState<Profile[]>([]);
  const [selected, setSelected] = useState<Profile | null>(null);

  const load = useCallback(async () => {
    let q = supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(100);
    const term = query.trim();
    if (term) {
      const digits = term.replace(/\D/g, '').replace(/^0/, '');
      if (/^[A-Za-z0-9]{6}$/.test(term) && /[A-Za-z]/.test(term)) q = q.eq('referral_code', term.toUpperCase());
      else q = digits ? q.ilike('phone', `%${digits}%`) : q.ilike('full_name', `%${term}%`);
    }
    const { data } = await q;
    setRows((data as Profile[]) ?? []);
  }, [query]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
      <div className="space-y-4">
        <SearchBox value={query} onChange={setQuery} placeholder="بحث بالاسم أو الهاتف أو رمز البطاقة" />
        <div className="overflow-hidden rounded-xl2 border border-line bg-white">
          {rows.length === 0 ? (
            <p className="py-12 text-center text-ink-muted">لا توجد نتائج.</p>
          ) : (
            <ul className="divide-y divide-line">
              {rows.map((p) => {
                const t = tierFor(p.lifetime_points);
                return (
                  <li key={p.id}>
                    <button onClick={() => setSelected(p)} className={`flex w-full items-center justify-between gap-3 px-5 py-4 text-right transition hover:bg-cream ${selected?.id === p.id ? 'bg-brand-50' : ''}`}>
                      <span>
                        <span className="block font-semibold">{p.full_name}</span>
                        <span dir="ltr" className="text-sm text-ink-muted">{formatPhone(p.phone)}</span>
                      </span>
                      <span className="flex items-center gap-2">
                        <span className={`chip ${t.badge}`}>{t.name}</span>
                        <span className="font-display text-lg font-bold">{numberFmt.format(p.points)}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
      <div className="lg:sticky lg:top-24 lg:self-start">
        {selected ? (
          <CustomerDetail key={selected.id} profile={selected} onChange={async () => {
            const { data } = await supabase.from('profiles').select('*').eq('id', selected.id).single();
            if (data) setSelected(data as Profile);
            load();
          }} />
        ) : (
          <p className="card p-8 text-center text-ink-muted">اختاري عميلة لعرض تفاصيلها وتعديل نقاطها.</p>
        )}
      </div>
    </div>
  );
}

function CustomerDetail({ profile, onChange }: { profile: Profile; onChange: () => Promise<void> }) {
  const [txns, setTxns] = useState<Txn[]>([]);
  const [delta, setDelta] = useState('');
  const [reason, setReason] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const tier = tierFor(profile.lifetime_points);

  const loadTxns = useCallback(async () => {
    const { data } = await supabase.from('loyalty_transactions').select('*').eq('profile_id', profile.id).order('created_at', { ascending: false }).limit(20);
    setTxns((data as Txn[]) ?? []);
  }, [profile.id]);
  useEffect(() => { loadTxns(); }, [loadTxns]);

  async function adjust(e: React.FormEvent) {
    e.preventDefault();
    const n = parseInt(delta, 10);
    if (!n) return setMsg({ ok: false, text: 'أدخلي عدد النقاط (موجب للإضافة، سالب للخصم).' });
    const { error } = await supabase.rpc('adjust_points', { p_profile: profile.id, p_points: n, p_reason: reason });
    if (error) return setMsg({ ok: false, text: friendlyError(error) });
    setMsg({ ok: true, text: 'تم تعديل الرصيد.' });
    syncWalletCard(profile.id);
    setDelta('');
    setReason('');
    await Promise.all([loadTxns(), onChange()]);
  }

  return (
    <div className="card p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xl font-bold">{profile.full_name}</p>
          <a href={waLink(profile.phone)} target="_blank" rel="noopener noreferrer" dir="ltr" className="text-sm text-[color:var(--status-done-ink)] hover:underline">{formatPhone(profile.phone)}</a>
        </div>
        <span className={`chip ${tier.badge}`}>{tier.name}</span>
      </div>
      <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-cream p-3"><dt className="text-xs text-ink-muted">الرصيد</dt><dd className="font-display text-xl font-bold">{numberFmt.format(profile.points)}</dd></div>
        <div className="rounded-xl bg-cream p-3"><dt className="text-xs text-ink-muted">المجموع</dt><dd className="font-display text-xl font-bold">{numberFmt.format(profile.lifetime_points)}</dd></div>
        <div className="rounded-xl bg-cream p-3"><dt className="text-xs text-ink-muted">كود الدعوة</dt><dd dir="ltr" className="font-mono font-bold">{profile.referral_code}</dd></div>
      </dl>
      <p className="mt-3 text-xs text-ink-muted">
        عضوة منذ {dateFmt.format(new Date(profile.created_at))}
        {profile.birthday && `، عيد الميلاد ${new Date(profile.birthday).toLocaleDateString('ar-LY', { day: 'numeric', month: 'long' })}`}
      </p>

      <form onSubmit={adjust} className="mt-6 space-y-3 border-t border-line pt-5">
        <p className="font-semibold">تعديل النقاط يدوياً</p>
        <div className="flex gap-2">
          <input type="number" dir="ltr" className="field w-28" placeholder="+50" value={delta} onChange={(e) => setDelta(e.target.value)} />
          <input className="field flex-1" placeholder="السبب (مثلاً: هدية عيد ميلاد)" value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>
        {msg && <p className={msg.ok ? 'alert-ok' : 'alert-error'}>{msg.text}</p>}
        <button className="btn-primary btn-sm">حفظ التعديل</button>
      </form>

      <div className="mt-6 border-t border-line pt-5">
        <p className="font-semibold">آخر الحركات</p>
        <ul className="mt-3 max-h-72 space-y-2 overflow-y-auto">
          {txns.map((t) => (
            <li key={t.id} className="flex justify-between gap-2 text-sm">
              <span className="text-ink-soft">{t.description} <span className="text-ink-muted">· {dateFmt.format(new Date(t.created_at))}</span></span>
              <span dir="ltr" className={`font-bold ${t.points >= 0 ? 'text-[color:var(--status-done-ink)]' : 'text-brand-700'}`}>{t.points >= 0 ? '+' : ''}{t.points}</span>
            </li>
          ))}
          {txns.length === 0 && <li className="text-sm text-ink-muted">لا توجد حركات.</li>}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Redemption codes                                                    */
/* ------------------------------------------------------------------ */

function CodesAdmin({ onChange }: { onChange: () => void }) {
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState<Redemption[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    let q = supabase.from('redemptions').select('*, profiles(full_name, phone)').order('created_at', { ascending: false }).limit(100);
    if (!showAll) q = q.eq('status', 'pending');
    const code = query.trim().toUpperCase();
    if (code) q = q.ilike('code', `%${code}%`);
    const { data } = await q;
    setRows((data as Redemption[]) ?? []);
  }, [query, showAll]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  async function act(r: Redemption, status: 'used' | 'cancelled') {
    if (status === 'cancelled' && !confirm(`إلغاء الكود وإرجاع ${r.points_cost} نقطة للعميلة؟`)) return;
    const { error } = await supabase.rpc('set_redemption_status', { p_redemption: r.id, p_status: status });
    if (error) return setMsg({ ok: false, text: friendlyError(error) });
    setMsg({ ok: true, text: status === 'used' ? `تم تسجيل استخدام ${r.code}.` : `تم إلغاء ${r.code} وإرجاع النقاط.` });
    if (status === 'cancelled') syncWalletCard(r.profile_id);
    await load();
    onChange();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchBox value={query} onChange={setQuery} placeholder="أدخلي الكود مثل MJ-AB12CD" />
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
          عرض المستخدمة والملغاة
        </label>
      </div>
      {msg && <p className={msg.ok ? 'alert-ok' : 'alert-error'}>{msg.text}</p>}
      {rows.length === 0 ? (
        <p className="card py-12 text-center text-ink-muted">لا توجد أكواد.</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {rows.map((r) => (
            <div key={r.id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <p dir="ltr" className="text-right font-mono text-xl font-bold text-brand-700">{r.code}</p>
                <p className="font-semibold">{r.reward_title}</p>
                <p className="text-sm text-ink-muted">{r.profiles?.full_name}، {dateFmt.format(new Date(r.created_at))}</p>
              </div>
              {r.status === 'pending' ? (
                <div className="flex gap-2">
                  <button className="btn-primary btn-sm" onClick={() => act(r, 'used')}><Check className="h-4 w-4" /> تم الاستخدام</button>
                  <button className="btn-ghost btn-sm" onClick={() => act(r, 'cancelled')}>إلغاء</button>
                </div>
              ) : (
                <span className={`chip ${r.status === 'used' ? 'bg-[var(--status-done-paper)] text-[color:var(--status-done-ink)]' : 'bg-[var(--status-cancelled-paper)] text-[color:var(--status-cancelled-ink)]'}`}>
                  {r.status === 'used' ? 'مستخدم' : 'ملغي'}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Rewards catalogue                                                   */
/* ------------------------------------------------------------------ */

function RewardsAdmin() {
  const [rows, setRows] = useState<Reward[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase.from('rewards').select('*').order('sort_order').order('points_cost');
    setRows((data as Reward[]) ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function save(r: Partial<Reward>) {
    if (!r.title?.trim() || !r.points_cost || r.points_cost <= 0) return setMsg({ ok: false, text: 'العنوان وعدد النقاط مطلوبان.' });
    const payload = { title: r.title.trim(), description: r.description?.trim() || null, points_cost: r.points_cost, active: r.active ?? true, sort_order: r.sort_order ?? 0 };
    const { error } = r.id
      ? await supabase.from('rewards').update(payload).eq('id', r.id)
      : await supabase.from('rewards').insert(payload);
    if (error) return setMsg({ ok: false, text: friendlyError(error) });
    setMsg({ ok: true, text: 'تم الحفظ.' });
    await load();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-ink-soft">هذه المكافآت تظهر للعميلات في حساباتهن وفي صفحة نادي الجمال.</p>
        <Link href="/loyalty" target="_blank" className="btn-ghost btn-sm"><ExternalLink className="h-4 w-4" /> معاينة الصفحة</Link>
      </div>
      {msg && <p className={msg.ok ? 'alert-ok' : 'alert-error'}>{msg.text}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((r) => <RewardEditor key={r.id} reward={r} onSave={save} />)}
        <RewardEditor reward={{ title: '', description: '', points_cost: 0, active: true, sort_order: rows.length + 1 }} onSave={save} isNew />
      </div>
    </div>
  );
}

function RewardEditor({ reward, onSave, isNew }: { reward: Partial<Reward>; onSave: (r: Partial<Reward>) => Promise<void>; isNew?: boolean }) {
  const [r, setR] = useState(reward);
  const dirty = JSON.stringify(r) !== JSON.stringify(reward);
  return (
    <form
      onSubmit={async (e) => { e.preventDefault(); await onSave(r); if (isNew) setR(reward); }}
      className={`card space-y-3 p-5 ${isNew ? 'border-dashed' : ''} ${r.active === false ? 'opacity-60' : ''}`}
    >
      {isNew && <p className="flex items-center gap-2 font-semibold text-brand-700"><Plus className="h-4 w-4" /> مكافأة جديدة</p>}
      <div className="flex gap-2">
        <input className="field flex-1" placeholder="العنوان" value={r.title ?? ''} onChange={(e) => setR({ ...r, title: e.target.value })} />
        <input type="number" min={1} dir="ltr" className="field w-28" placeholder="النقاط" value={r.points_cost || ''} onChange={(e) => setR({ ...r, points_cost: Number(e.target.value) })} />
      </div>
      <input className="field" placeholder="وصف قصير" value={r.description ?? ''} onChange={(e) => setR({ ...r, description: e.target.value })} />
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={r.active ?? true} onChange={(e) => setR({ ...r, active: e.target.checked })} />
          متاحة للعميلات
        </label>
        <button className="btn-primary btn-sm" disabled={!dirty}><Save className="h-4 w-4" /> {isNew ? 'إضافة' : 'حفظ'}</button>
      </div>
    </form>
  );
}
