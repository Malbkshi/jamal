'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function GoogleWalletButton() {
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Google Wallet is for Android; iPhones can't store these cards.
    if (/iPhone|iPad|iPod/.test(navigator.userAgent)) return;
    fetch('/api/wallet/google')
      .then((r) => r.json())
      .then((j: { enabled?: boolean }) => setEnabled(Boolean(j.enabled)))
      .catch(() => {});
  }, []);

  if (!enabled) return null;

  async function add() {
    setBusy(true);
    setError(null);
    try {
      const { data } = await supabase.auth.getSession();
      const res = await fetch('/api/wallet/google', {
        method: 'POST',
        headers: { Authorization: `Bearer ${data.session?.access_token ?? ''}` },
      });
      const json = (await res.json()) as { url?: string };
      if (!json.url) throw new Error();
      window.location.href = json.url;
    } catch {
      setError('تعذّر تجهيز البطاقة. حاولي مرة أخرى.');
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        onClick={add}
        disabled={busy}
        className="flex w-full items-center justify-center gap-3 rounded-full bg-[var(--gwallet-bg)] px-5 py-3 text-[color:var(--gwallet-ink)] transition hover:bg-[var(--gwallet-bg-hover)] disabled:opacity-60"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
          <path fill="var(--gwallet-blue)" d="M3 7.5A2.5 2.5 0 0 1 5.5 5h13A2.5 2.5 0 0 1 21 7.5V9H3z" />
          <path fill="var(--gwallet-green)" d="M3 9h18v3H3z" />
          <path fill="var(--gwallet-yellow)" d="M3 12h18v3H3z" />
          <path fill="var(--gwallet-red)" d="M3 15h18v1.5A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5z" />
        </svg>
        <span className="text-[15px] font-semibold">{busy ? 'جارٍ التجهيز…' : 'أضيفي البطاقة إلى Google Wallet'}</span>
      </button>
      {error && <p className="mt-2 text-center text-sm text-error">{error}</p>}
    </div>
  );
}
