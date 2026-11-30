'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { nav, site } from '@/lib/site';

export default function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) return null;

  return (
    <footer className="mt-auto bg-night text-night-ink">
      <div className="container pb-10 pt-20">
        <p className="font-display text-display-s font-bold text-night-ink">منال الجمال</p>
        <p className="mt-3 text-night-muted">{site.tagline}، {site.city}.</p>

        <div className="mt-14 grid gap-10 border-t pt-10 md:grid-cols-3" style={{ borderTopColor: "var(--color-ink-2)" }}>
          <div>
            <p className="text-sm text-night-muted">الصفحات</p>
            <ul className="mt-4 space-y-3">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-colors duration-short hover:text-brand-200">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm text-night-muted">تواصلي معنا</p>
            <ul className="mt-4 space-y-3">
              <li>
                <a href={site.phoneHref} className="transition-colors duration-short hover:text-brand-200">
                  <span dir="ltr">{site.phone}</span>
                </a>
              </li>
              <li>
                <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="transition-colors duration-short hover:text-brand-200">
                  واتساب
                </a>
              </li>
              <li>
                <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="transition-colors duration-short hover:text-brand-200">
                  إنستغرام <span dir="ltr">manaljcenter@</span>
                </a>
              </li>
              <li>
                <a href={site.maps} target="_blank" rel="noopener noreferrer" className="transition-colors duration-short hover:text-brand-200">
                  الموقع على الخريطة
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-sm text-night-muted">نادي الجمال</p>
            <p className="mt-4 max-w-xs leading-7">نقطة عن كل دينار مع كل زيارة، تستبدلينها بجلسات ومنتجات.</p>
            <Link href="/account/register" className="btn-light btn-sm mt-6">
              انضمي مجاناً
            </Link>
          </div>
        </div>

        <p className="mt-16 text-sm text-night-muted">
          © {new Date().getFullYear()} {site.name}. جميع الحقوق محفوظة.
        </p>
      </div>
    </footer>
  );
}
