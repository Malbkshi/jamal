'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { supabase, friendlyError } from '@/lib/supabase';
import PasswordField from '@/components/password-field';

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (err) {
      setBusy(false);
      return setError(friendlyError(err));
    }
    const { data: ok } = await supabase.rpc('is_admin');
    setBusy(false);
    if (!ok) {
      await supabase.auth.signOut();
      return setError('هذا الحساب ليس لديه صلاحية الإدارة.');
    }
    router.replace('/admin');
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-blush/60 p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-5 p-8">
        <div className="text-center">
          <Image src="/images/logo.png" alt="" width={1133} height={952} className="mx-auto h-16 w-auto" />
          <h1 className="mt-4 text-2xl font-bold">لوحة الإدارة</h1>
          <p className="text-sm text-ink-muted">لفريق مركز منال الجمال فقط</p>
        </div>
        <div>
          <label htmlFor="email" className="field-label">البريد الإلكتروني</label>
          <input id="email" type="email" dir="ltr" className="field" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
        </div>
        <div>
          <label htmlFor="pw" className="field-label">كلمة المرور</label>
          <PasswordField id="pw" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </div>
        {error && <p className="alert-error">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'جارٍ الدخول…' : 'دخول'}</button>
      </form>
    </div>
  );
}
