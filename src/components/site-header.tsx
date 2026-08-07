"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { ARTICLE_CATEGORIES } from "@/data/articles";
import ThemeToggle from "@/components/theme-toggle";

const NAV = [
  { name: "الرئيسية", href: "/" },
  { name: "الأخبار", href: "/news" },
  { name: "خدماتنا", href: "/services" },
  { name: "عن المركز", href: "/about" },
  { name: "اتصلي بنا", href: "/contact" },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the drawer on navigation and lock the body while it is open.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-500 ease-smooth ${
        scrolled
          ? "border-line bg-bg/80 backdrop-blur-xl supports-[backdrop-filter]:bg-bg/70"
          : "border-transparent bg-bg"
      }`}
    >
      <div className="shell">
        <div className="flex h-[4.5rem] items-center justify-between gap-6 md:h-20">
          <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="مركز منال الجمال">
            <Image
              src="/images/logo.png"
              alt=""
              width={48}
              height={48}
              className="h-11 w-11 rounded-full object-contain"
              priority
            />
            <span className="hidden font-display text-lg font-bold leading-tight sm:block">
              منال الجمال
              <span className="block text-[0.65rem] font-medium uppercase tracking-[0.2em] text-faint">
                Beauty Journal
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="التنقل الرئيسي">
            {NAV.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300 ${
                  isActive(link.href) ? "text-ink" : "text-muted hover:text-ink"
                }`}
              >
                {link.name}
                {isActive(link.href) && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-raised"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/booking" className="btn-brand hidden px-5 py-2.5 text-sm sm:inline-flex">
              احجزي موعدك
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="grid h-10 w-10 place-items-center rounded-full border border-line text-ink lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Category rail — only on news pages, keeps topics one tap away. */}
      {pathname.startsWith("/news") && (
        <div className="border-t border-line/70">
          <div className="shell">
            <div className="scrollbar-none flex gap-2 overflow-x-auto py-3">
              <Link
                href="/news"
                className={`chip shrink-0 ${pathname === "/news" ? "chip-active" : ""}`}
              >
                كل الأخبار
              </Link>
              {ARTICLE_CATEGORIES.map((c) => (
                <Link
                  key={c.slug}
                  href={`/news/category/${c.slug}`}
                  className={`chip shrink-0 ${
                    pathname === `/news/category/${c.slug}` ? "chip-active" : ""
                  }`}
                >
                  {c.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-line bg-bg lg:hidden"
          >
            <div className="shell space-y-1 py-5">
              {NAV.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`block rounded-xl px-4 py-3 text-lg font-medium transition-colors ${
                    isActive(link.href) ? "bg-raised text-ink" : "text-muted hover:bg-raised"
                  }`}
                >
                  {link.name}
                </Link>
              ))}

              <div className="pt-3">
                <p className="eyebrow mb-3 px-4">أقسام المجلة</p>
                <div className="flex flex-wrap gap-2 px-4">
                  {ARTICLE_CATEGORIES.map((c) => (
                    <Link key={c.slug} href={`/news/category/${c.slug}`} className="chip">
                      {c.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="px-4 pt-5">
                <Link href="/booking" className="btn-brand w-full">
                  احجزي موعدك الآن
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
