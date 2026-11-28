'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X, UserRound, CalendarHeart } from 'lucide-react';
import Logo from './logo';
import { nav } from '@/lib/site';
import { useAuth } from './auth-provider';
import { numberFmt } from '@/lib/loyalty';

export default function SiteHeader() {
  const pathname = usePathname();
  const { user, profile } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
  }, [open]);

  if (pathname.startsWith('/admin')) return null;

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  const accountLink = (
    <Link
      href={user ? '/account' : '/account/login'}
      className="inline-flex items-center gap-2 rounded-full border border-line bg-white/70 px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand-300 hover:text-brand-700"
    >
      <UserRound className="h-4 w-4" />
      {user ? (
        <span>
          حسابي
          {profile && <span className="mr-1 text-brand-600">· {numberFmt.format(profile.points)} نقطة</span>}
        </span>
      ) : (
        <span>تسجيل الدخول</span>
      )}
    </Link>
  );

  return (
    <header
      className={`sticky top-0 z-40 transition-all ${
        scrolled ? 'border-b border-line/70 bg-cream/85 backdrop-blur-md' : 'bg-transparent'
      }`}
    >
      <div className="container flex h-20 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="القائمة الرئيسية">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-full px-3.5 py-2 text-[15px] font-medium transition ${
                isActive(item.href) ? 'bg-brand-50 text-brand-700' : 'text-ink-soft hover:text-ink'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {accountLink}
          <Link href="/booking" className="btn-primary btn-sm">
            <CalendarHeart className="h-4 w-4" />
            احجزي موعدك
          </Link>
        </div>

        <button
          type="button"
          className="rounded-full p-2 text-ink lg:hidden"
          onClick={() => setOpen(true)}
          aria-label="فتح القائمة"
          aria-expanded={open}
        >
          <Menu className="h-7 w-7" />
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-ink/30 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col bg-cream p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <Logo />
              <button type="button" onClick={() => setOpen(false)} className="rounded-full p-2" aria-label="إغلاق القائمة">
                <X className="h-6 w-6" />
              </button>
            </div>
            <nav className="mt-8 flex flex-col gap-1">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-xl px-4 py-3 text-lg font-medium ${
                    isActive(item.href) ? 'bg-brand-50 text-brand-700' : 'text-ink'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-auto flex flex-col gap-3">
              {accountLink}
              <Link href="/booking" className="btn-primary">
                <CalendarHeart className="h-5 w-5" />
                احجزي موعدك
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
