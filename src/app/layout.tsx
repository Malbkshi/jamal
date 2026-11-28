import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { El_Messiri } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/components/auth-provider';
import SiteHeader from '@/components/site-header';
import SiteFooter from '@/components/site-footer';
import WhatsAppButton from '@/components/whatsapp-button';
import InstallPrompt from '@/components/install-prompt';
import { site } from '@/lib/site';

const plex = localFont({
  src: [
    { path: '../../public/Fonts/IBMPlexSansArabic-Light.ttf', weight: '300' },
    { path: '../../public/Fonts/IBMPlexSansArabic-Regular.ttf', weight: '400' },
    { path: '../../public/Fonts/IBMPlexSansArabic-Medium.ttf', weight: '500' },
    { path: '../../public/Fonts/IBMPlexSansArabic-SemiBold.ttf', weight: '600' },
    { path: '../../public/Fonts/IBMPlexSansArabic-Bold.ttf', weight: '700' },
  ],
  variable: '--font-plex',
  display: 'swap',
});

const display = El_Messiri({
  subsets: ['arabic', 'latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: 'مركز منال الجمال | العناية بالبشرة وإزالة الشعر بالليزر في طرابلس',
    template: '%s | مركز منال الجمال',
  },
  description:
    'مركز منال الجمال في طرابلس: عناية بالبشرة، إزالة الشعر بالليزر، بلازما وجلسات Esthemax. احجزي موعدك واجمعي النقاط في نادي الجمال.',
  keywords: ['منال الجمال', 'العناية بالبشرة', 'إزالة الشعر بالليزر', 'طرابلس', 'ليبيا', 'Esthemax', 'برنامج ولاء'],
  icons: { icon: '/icons/icon-192.png?v=2', apple: '/icons/apple-touch-icon.png?v=2' },
  appleWebApp: { capable: true, title: 'منال الجمال', statusBarStyle: 'default' },
  formatDetection: { telephone: false },
  openGraph: {
    title: 'مركز منال الجمال',
    description: 'عناية بالبشرة وإزالة الشعر بالليزر في طرابلس — مع نادي الجمال لمكافأة عميلاتنا.',
    url: site.url,
    siteName: site.name,
    locale: 'ar_LY',
    type: 'website',
    images: [{ url: '/images/logo.png', width: 1133, height: 952, alt: site.name }],
  },
};

export const viewport: Viewport = { themeColor: '#FBF6F3' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${plex.variable} ${display.variable}`}>
      <body className="flex min-h-screen flex-col">
        <AuthProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <WhatsAppButton />
          <InstallPrompt />
        </AuthProvider>
      </body>
    </html>
  );
}
