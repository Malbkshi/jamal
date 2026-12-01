'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import AuthShell from '@/components/auth-shell';
import PasswordField from '@/components/password-field';
import { supabase, friendlyError } from '@/lib/supabase';
import { normalizePhone, phoneToAuthEmail } from '@/lib/loyalty';
import { useAuth } from '@/components/auth-provider';
import GoogleSignIn from '@/components/google-sign-in';
import { site } from '@/lib/site';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const rawNext = params.get('next') ?? '';
  // Only same-site paths: '//host' and '/\\host' would leave the site.
  const next = /^\/(?![/\\])/.test(rawNext) ? rawNext : '/account';
  const { user } = useAuth();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) router.replace(next);
  }, [user, next, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const normalized = normalizePhone(phone);
    if (!normalized) return setError('رقم الهاتف غير صحيح. مثال: 0924275555');
    setBusy(true);
    const { error: err } = await supabase.auth.signInWithPassword({
      email: phoneToAuthEmail(normalized),
      password,
    });
    setBusy(false);
    if (err) return setError(friendlyError(err));
    router.replace(next);
  }

  return (
    <>
    <GoogleSignIn />
    <form onSubmit={submit} className="mt-6 space-y-5" noValidate>
      <div>
        <label htmlFor="phone" className="field-label">رقم الهاتف</label>
        <input id="phone" className="field text-left" dir="ltr" inputMode="tel" autoComplete="tel" placeholder="092 427 5555"
          value={phone} onChange={(e) => setPhone(e.target.value)} required />
      </div>
      <div>
        <label htmlFor="password" className="field-label">كلمة المرور</label>
        <PasswordField id="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      {error && <p className="alert-error" role="alert">{error}</p>}
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'جارٍ الدخول…' : 'تسجيل الدخول'}</button>
      <p className="text-center text-ink-soft">
        ليس لديك حساب؟{' '}
        <Link href="/account/register" className="whitespace-nowrap font-semibold text-brand-700 hover:underline">أنشئي حساباً مجاناً</Link>
      </p>
      <p className="text-center text-sm text-ink-muted">
        نسيتِ كلمة المرور؟{' '}
        <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="whitespace-nowrap font-semibold text-brand-700">راسلينا على واتساب</a>{' '}
        وسنساعدك.
      </p>
    </form>
    </>
  );
}

export default function LoginPage() {
  return (
    <AuthShell title="أهلاً بعودتك" lead="سجّلي الدخول لمتابعة نقاطك وحجوزاتك.">
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
