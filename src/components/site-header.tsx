'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X, UserRound } from 'lucide-react';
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

  const accountLabel = user ? (profile ? `حسابي، ${numberFmt.format(profile.points)} نقطة` : 'حسابي') : 'تسجيل الدخول';

  return (
    <header
      className={`nav-bar sticky top-0 z-40 border-b transition-[border-color] duration-short ${
        scrolled ? 'border-line' : 'border-transparent'
      }`}
    >
      <div className="container flex h-[72px] items-center justify-between gap-3 sm:gap-6">
        <Logo />

        <nav className="hidden items-center gap-1 xl:flex" aria-label="القائمة الرئيسية">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={`whitespace-nowrap rounded-full px-3 py-2 text-[15px] transition-colors duration-short hover:text-ink ${
                isActive(item.href) ? 'font-semibold text-brand-700' : 'text-ink-soft'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={user ? '/account' : '/account/login'}
            className="hidden items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-[15px] text-ink-soft transition-colors duration-short hover:text-ink sm:inline-flex"
          >
            <UserRound className="h-4 w-4" aria-hidden="true" />
            {accountLabel}
          </Link>
          <Link href="/booking" className="btn-primary btn-sm hidden min-[380px]:inline-flex">
            احجزي<span className="hidden sm:inline">&nbsp;موعداً</span>
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors duration-short hover:bg-paper-2 xl:hidden"
            onClick={() => setOpen(true)}
            aria-label="فتح القائمة"
            aria-expanded={open}
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 xl:hidden" role="dialog" aria-modal="true" aria-label="القائمة">
          <div className="scrim absolute inset-0" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col bg-paper p-6">
            <div className="flex items-center justify-between">
              <Logo />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-paper-2"
                aria-label="إغلاق القائمة"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <nav className="mt-8 flex flex-col" aria-label="القائمة الرئيسية">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={`border-b border-line py-4 text-lg ${isActive(item.href) ? 'font-semibold text-brand-700' : 'text-ink'}`}
                >
                  {item.label}
                </Link>
              ))}
              <Link href={user ? '/account' : '/account/login'} className="border-b border-line py-4 text-lg text-ink">
                {accountLabel}
              </Link>
            </nav>
            <Link href="/booking" className="btn-primary mt-auto">
              احجزي موعداً
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
