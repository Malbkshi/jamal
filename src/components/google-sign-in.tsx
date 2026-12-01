'use client';

import { useState } from 'react';
import { supabase, friendlyError } from '@/lib/supabase';

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path fill="var(--gwallet-yellow)" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="var(--gwallet-red)" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="var(--gwallet-green)" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="var(--gwallet-blue)" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

/** "Continue with Google". A first-time Google customer adds her phone on /account. */
export default function GoogleSignIn({ next = '/account' }: { next?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function go() {
    setError(null);
    setBusy(true);
    // Ask Supabase first, so a disabled provider shows a message instead of a raw error page.
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (url && key) {
        const res = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key } });
        const settings = (await res.json()) as { external?: { google?: boolean } };
        if (!settings.external?.google) {
          setBusy(false);
          setError('الدخول بحساب Google غير متاح حالياً. سجّلي برقم الهاتف، أو حاولي لاحقاً.');
          return;
        }
      }
    } catch {
      // If the check fails, try the sign-in anyway.
    }
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}${next}` },
    });
    if (err) {
      setBusy(false);
      setError(friendlyError(err));
    }
  }

  return (
    <div>
      <button type="button" onClick={go} disabled={busy} className="btn-outline w-full gap-3">
        <GoogleMark />
        {busy ? 'جارٍ التحويل إلى Google…' : 'المتابعة بحساب Google'}
      </button>
      {error && <p className="alert-error mt-3" role="alert">{error}</p>}
      <div className="mt-6 flex items-center gap-4 text-sm text-ink-muted" aria-hidden="true">
        <span className="h-px flex-1 bg-line" />
        أو برقم الهاتف
        <span className="h-px flex-1 bg-line" />
      </div>
    </div>
  );
}
