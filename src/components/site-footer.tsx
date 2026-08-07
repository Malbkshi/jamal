import Link from "next/link";
import Image from "next/image";
import { FaInstagram, FaFacebook, FaWhatsapp } from "react-icons/fa";
import { ARTICLE_CATEGORIES } from "@/data/articles";

const YEAR = new Date().getFullYear();

export default function SiteFooter() {
  return (
    <footer className="relative mt-section border-t border-line bg-surface">
      <div className="shell py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Link href="/" className="mb-5 flex items-center gap-3">
              <Image
                src="/images/logo.png"
                alt=""
                width={44}
                height={44}
                className="h-11 w-11 rounded-full object-contain"
              />
              <span className="font-display text-lg font-bold">منال الجمال</span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted">
              مجلة ومركز متخصص في العناية بالبشرة وإزالة الشعر في طرابلس، ليبيا. أخبار
              ومراجعات وإرشادات عملية.
            </p>
            <div className="mt-6 flex gap-3">
              <a
                href="https://instagram.com/manaljcenter"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="انستغرام"
                className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition-colors hover:border-brand hover:text-brand"
              >
                <FaInstagram size={17} />
              </a>
              <a
                href="https://m.me/manaljcenter"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="فيسبوك"
                className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition-colors hover:border-brand hover:text-brand"
              >
                <FaFacebook size={17} />
              </a>
              <a
                href="https://wa.me/218924275555"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="واتساب"
                className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition-colors hover:border-brand hover:text-brand"
              >
                <FaWhatsapp size={17} />
              </a>
            </div>
          </div>

          <nav aria-labelledby="footer-magazine">
            <h2 id="footer-magazine" className="mb-4 text-sm font-bold">
              المجلة
            </h2>
            <ul className="space-y-2.5 text-sm text-muted">
              <li>
                <Link href="/news" className="transition-colors hover:text-brand">
                  كل الأخبار
                </Link>
              </li>
              {ARTICLE_CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/news/category/${c.slug}`}
                    className="transition-colors hover:text-brand"
                  >
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-center">
            <h2 id="footer-center" className="mb-4 text-sm font-bold">
              المركز
            </h2>
            <ul className="space-y-2.5 text-sm text-muted">
              <li>
                <Link href="/services" className="transition-colors hover:text-brand">
                  خدماتنا
                </Link>
              </li>
              <li>
                <Link href="/esthemax" className="transition-colors hover:text-brand">
                  منتجات Esthemax
                </Link>
              </li>
              <li>
                <Link href="/booking" className="transition-colors hover:text-brand">
                  حجز موعد
                </Link>
              </li>
              <li>
                <Link href="/booking-status" className="transition-colors hover:text-brand">
                  حالة الحجز
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-brand">
                  عن المركز
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <h2 className="mb-4 text-sm font-bold">تواصلي معنا</h2>
            <ul className="space-y-2.5 text-sm text-muted">
              <li>
                <a href="tel:+218924275555" dir="ltr" className="hover:text-brand">
                  +218 92 427 5555
                </a>
              </li>
              <li>
                <a href="mailto:info@manalaljamal.com" className="hover:text-brand">
                  info@manalaljamal.com
                </a>
              </li>
              <li>طرابلس، ليبيا</li>
              <li>
                <a
                  href="https://maps.app.goo.gl/9eSQqZo6Km4k47b47"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brand"
                >
                  موقعنا على الخريطة
                </a>
              </li>
            </ul>
            <Link href="/booking" className="btn-ghost mt-6 w-full text-sm">
              احجزي موعدك
            </Link>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-line pt-8 text-xs text-faint sm:flex-row">
          <p>© {YEAR} مركز منال الجمال. جميع الحقوق محفوظة.</p>
          <div className="flex items-center gap-5">
            <Link href="/news/rss.xml" className="hover:text-brand">
              RSS
            </Link>
            <Link href="/sitemap.xml" className="hover:text-brand">
              خريطة الموقع
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
