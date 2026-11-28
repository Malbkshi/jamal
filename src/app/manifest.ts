import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'مركز منال الجمال',
    short_name: 'منال الجمال',
    description: 'احجزي موعدك وتابعي نقاطك في نادي الجمال.',
    lang: 'ar',
    dir: 'rtl',
    start_url: '/account?source=app',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#FBF6F3',
    theme_color: '#FBF6F3',
    categories: ['beauty', 'lifestyle', 'health'],
    icons: [
      { src: '/icons/icon-192.png?v=2', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png?v=2', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png?v=2', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'احجزي موعدك', url: '/booking', icons: [{ src: '/icons/icon-192.png?v=2', sizes: '192x192' }] },
      { name: 'بطاقتي ونقاطي', url: '/account', icons: [{ src: '/icons/icon-192.png?v=2', sizes: '192x192' }] },
    ],
  };
}
