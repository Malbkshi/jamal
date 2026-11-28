'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Instagram, MapPin, Phone, MessageCircle } from 'lucide-react';
import { nav, site } from '@/lib/site';

export default function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) return null;

  return (
    <footer className="mt-auto bg-ink text-white/80">
      <div className="container grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl font-bold text-white">{site.name}</p>
          <p className="mt-1 text-sm text-white/60">{site.tagline}</p>
          <p className="mt-5 max-w-sm leading-7">
            انضمي إلى نادي الجمال واجمعي النقاط مع كل زيارة، ثم استبدليها بجلسات ومنتجات مجانية.
          </p>
          <Link href="/account/register" className="btn-light btn-sm mt-6">
            انضمي مجاناً
          </Link>
        </div>

        <div>
          <p className="mb-4 font-semibold text-white">روابط</p>
          <ul className="space-y-2.5">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-4 font-semibold text-white">تواصلي معنا</p>
          <ul className="space-y-3">
            <li>
              <a href={site.phoneHref} className="flex items-center gap-2 hover:text-white">
                <Phone className="h-4 w-4" /> <span dir="ltr">{site.phone}</span>
              </a>
            </li>
            <li>
              <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white">
                <MessageCircle className="h-4 w-4" /> واتساب
              </a>
            </li>
            <li>
              <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white">
                <Instagram className="h-4 w-4" /> manaljcenter@
              </a>
            </li>
            <li>
              <a href={site.maps} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white">
                <MapPin className="h-4 w-4" /> {site.city}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container py-5 text-sm text-white/50">
          © {new Date().getFullYear()} {site.name}. جميع الحقوق محفوظة.
        </div>
      </div>
    </footer>
  );
}
