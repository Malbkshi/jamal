import type { Metadata, Viewport } from "next";
import "./globals.css";
import { cairo, ibmPlex } from "@/fonts";
import { ThemeProvider } from "@/components/theme-provider";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import FloatingContact from "@/components/floating-contact";

const SITE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://manalaljamal.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "مركز منال الجمال — أخبار التجميل والعناية بالبشرة",
    template: "%s | مركز منال الجمال",
  },
  description:
    "مجلة ومركز متخصص في العناية بالبشرة وإزالة الشعر. آخر أخبار مستحضرات التجميل، مراجعات المنتجات، وإرشادات الروتين اليومي للبشرة.",
  keywords: [
    "أخبار التجميل",
    "العناية بالبشرة",
    "مستحضرات التجميل",
    "روتين البشرة",
    "إزالة الشعر",
    "منال الجمال",
    "طرابلس",
    "ليبيا",
  ],
  authors: [{ name: "مركز منال الجمال" }],
  robots: { index: true, follow: true },
  icons: { icon: "/images/logo.png", apple: "/images/logo.png" },
  openGraph: {
    title: "مركز منال الجمال — أخبار التجميل والعناية بالبشرة",
    description:
      "آخر أخبار مستحضرات التجميل والعناية بالبشرة، مع خدمات المركز في طرابلس، ليبيا.",
    url: SITE_URL,
    siteName: "مركز منال الجمال",
    locale: "ar_LY",
    type: "website",
    images: [{ url: "/images/logo.png", width: 512, height: 512, alt: "مركز منال الجمال" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "مركز منال الجمال — أخبار التجميل والعناية بالبشرة",
    description: "آخر أخبار مستحضرات التجميل والعناية بالبشرة.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FBF8F6" },
    { media: "(prefers-color-scheme: dark)", color: "#14110F" },
  ],
};

/** Applies the stored theme before first paint so dark mode never flashes. */
const noFlashTheme = `(function(){try{var t=localStorage.getItem('mj-theme');var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=d?'dark':'light';}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${ibmPlex.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: noFlashTheme }} />
      </head>
      <body className="min-h-screen bg-bg text-ink">
        <ThemeProvider defaultTheme="light">
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:text-bg"
          >
            تخطَّ إلى المحتوى
          </a>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
          <FloatingContact />
        </ThemeProvider>
      </body>
    </html>
  );
}
