'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { X, Share, SquarePlus, Download } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'mj-install-dismissed';
const DISMISS_DAYS = 14;

function recentlyDismissed() {
  try {
    const t = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return Date.now() - t < DISMISS_DAYS * 864e5;
  } catch {
    return false;
  }
}

export default function InstallPrompt() {
  const pathname = usePathname();
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [mode, setMode] = useState<'hidden' | 'android' | 'ios'>('hidden');
  const [showIosSteps, setShowIosSteps] = useState(false);
  // Wait until the visitor has scrolled past the first screen (or 30s) so the prompt never covers the hero.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const go = () => setReady(true);
    const onScroll = () => { if (window.scrollY > window.innerHeight * 0.8) go(); };
    const t = setTimeout(go, 30000);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { clearTimeout(t); window.removeEventListener('scroll', onScroll); };
  }, []);

  // Register the service worker once.
  useEffect(() => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone || recentlyDismissed()) return;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setMode('android');
    };
    window.addEventListener('beforeinstallprompt', onPrompt);

    // iPhone/iPad Safari has no install event: show manual steps instead.
    const ua = navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/.test(ua) || (ua.includes('Mac') && 'ontouchend' in document);
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|GSA|Instagram|FBAN|FBAV/.test(ua);
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (isIos && isSafari) timer = setTimeout(() => setMode('ios'), 4000);

    const onInstalled = () => setMode('hidden');
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
      if (timer) clearTimeout(timer);
    };
  }, []);

  if (mode === 'hidden' || !ready || pathname.startsWith('/admin')) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {}
    setMode('hidden');
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    setDeferred(null);
    if (outcome === 'accepted') setMode('hidden');
    else dismiss();
  };

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 sm:inset-x-auto sm:right-5 sm:w-96" role="dialog" aria-label="تثبيت التطبيق">
      <div className="card p-4">
        <div className="flex items-start gap-3">
          <Image src="/icons/icon-192.png" alt="" width={48} height={48} className="h-12 w-12 shrink-0 rounded-xl border border-line" />
          <div className="min-w-0 flex-1">
            <p className="font-bold">ثبّتي تطبيق منال الجمال</p>
            <p className="mt-0.5 text-sm leading-6 text-ink-soft">بطاقتك ونقاطك وحجوزاتك بضغطة واحدة من شاشة هاتفك.</p>
          </div>
          <button onClick={dismiss} className="-m-1 rounded-full p-1 text-ink-muted hover:text-ink" aria-label="إغلاق">
            <X className="h-5 w-5" />
          </button>
        </div>

        {mode === 'android' && (
          <div className="mt-4 flex gap-2">
            <button onClick={install} className="btn-primary btn-sm flex-1">
              <Download className="h-4 w-4" /> تثبيت التطبيق
            </button>
            <button onClick={dismiss} className="btn-ghost btn-sm">لاحقاً</button>
          </div>
        )}

        {mode === 'ios' &&
          (showIosSteps ? (
            <ol className="mt-4 space-y-3 rounded-xl bg-cream p-4 text-sm">
              <li className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">1</span>
                <span>
                  اضغطي زر المشاركة <Share className="mx-1 inline h-4 w-4 text-brand-700" /> أسفل الشاشة
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">2</span>
                <span>
                  اختاري «إضافة إلى الشاشة الرئيسية» <SquarePlus className="mx-1 inline h-4 w-4" />
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">3</span>
                <span>اضغطي «إضافة»، وسيظهر التطبيق على شاشتك</span>
              </li>
            </ol>
          ) : (
            <div className="mt-4 flex gap-2">
              <button onClick={() => setShowIosSteps(true)} className="btn-primary btn-sm flex-1">
                <SquarePlus className="h-4 w-4" /> كيف أثبّته؟
              </button>
              <button onClick={dismiss} className="btn-ghost btn-sm">لاحقاً</button>
            </div>
          ))}
      </div>
    </div>
  );
}
