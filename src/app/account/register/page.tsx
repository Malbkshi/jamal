'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import AuthShell from '@/components/auth-shell';
import PasswordField from '@/components/password-field';
import { supabase, friendlyError } from '@/lib/supabase';
import { normalizePhone, phoneToAuthEmail, WELCOME_POINTS } from '@/lib/loyalty';
import { useAuth } from '@/components/auth-provider';
import GoogleSignIn from '@/components/google-sign-in';

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, refreshProfile } = useAuth();
  const [name, setName] = useState(params.get('name') ?? '');
  const [phone, setPhone] = useState(params.get('phone') ?? '');
  const [password, setPassword] = useState('');
  const [referral, setReferral] = useState((params.get('ref') ?? '').toUpperCase());
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) router.replace('/account');
  }, [user, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const normalized = normalizePhone(phone);
    if (name.trim().length < 2) return setError('اكتبي اسمك.');
    if (!normalized) return setError('رقم الهاتف غير صحيح. مثال: 0924275555');
    if (password.length < 6) return setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل.');
    if (!agree) return setError('يرجى الموافقة على شروط نادي الجمال.');

    setBusy(true);
    const { data, error: err } = await supabase.auth.signUp({
      email: phoneToAuthEmail(normalized),
      password,
      options: {
        data: { full_name: name.trim(), phone: normalized, referral_code: referral.trim() || null },
      },
    });
    setBusy(false);
    if (err) return setError(friendlyError(err));
    if (!data.session) {
      return setError('تم إنشاء الحساب لكن تسجيل الدخول يتطلب تفعيلاً من المركز. تواصلي معنا عبر واتساب.');
    }
    await refreshProfile();
    router.replace('/account?welcome=1');
  }

  return (
    <>
    <GoogleSignIn />
    <form onSubmit={submit} className="mt-6 space-y-5" noValidate>
      <div>
        <label htmlFor="name" className="field-label">الاسم الكامل</label>
        <input id="name" className="field" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div>
        <label htmlFor="phone" className="field-label">رقم الهاتف</label>
        <input id="phone" className="field text-left" dir="ltr" inputMode="tel" autoComplete="tel" placeholder="092 427 5555"
          value={phone} onChange={(e) => setPhone(e.target.value)} required />
        <p className="mt-1.5 text-xs text-ink-muted">استخدمي نفس الرقم الذي تحجزين به لتُضاف نقاطك تلقائياً.</p>
      </div>
      <div>
        <label htmlFor="password" className="field-label">كلمة المرور</label>
        <PasswordField id="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
      </div>
      <div>
        <label htmlFor="ref" className="field-label">
          كود الدعوة <span className="font-normal text-ink-muted">(اختياري)</span>
        </label>
        <input id="ref" className="field text-left font-mono" dir="ltr" maxLength={6}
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
      <button className="btn-primary w-full" disabled={busy}>
        {busy ? 'جارٍ إنشاء الحساب…' : `إنشاء الحساب واستلام ${WELCOME_POINTS} نقطة`}
      </button>
      <p className="text-center text-ink-soft">
        لديك حساب؟{' '}
        <Link href="/account/login" className="whitespace-nowrap font-semibold text-brand-700 hover:underline">سجّلي الدخول</Link>
      </p>
    </form>
    </>
  );
}

export default function RegisterPage() {
  return (
    <AuthShell title="انضمي إلى نادي الجمال" lead="حساب مجاني برقم هاتفك، اجمعي النقاط من أول زيارة.">
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
