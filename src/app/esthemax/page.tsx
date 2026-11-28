import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Gift } from 'lucide-react';
import PageHero from '@/components/page-hero';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'منتجات Esthemax',
  description: 'منتجات وأقنعة Esthemax الكندية الاحترافية للعناية بالبشرة في مركز منال الجمال.',
};

const products = [
  { name: 'Collagen Massage Cream', image: '/images/esthemax/Collagen-Massage-Cream-570x684.png' },
  { name: 'Lemon Soft Peeling Gel', image: '/images/esthemax/Lemon-Soft-peeling-Gel-from-esthemax-canada-370x444.jpg' },
  { name: 'Skin Warrior', image: '/images/esthemax/skin-warrior.jpg' },
  { name: 'Gold Mask', image: '/images/esthemax/gold-mask.jpg' },
  { name: 'Egyptian Rose', image: '/images/esthemax/egyptiam-rose.jpg' },
  { name: 'Charcoal Mask', image: '/images/esthemax/charcoal-mask.jpg' },
  { name: 'Blue Glacier', image: '/images/esthemax/blue-glacier.jpg' },
  { name: 'Antioxidant Goji', image: '/images/esthemax/antioxidant-goji.jpg' },
];

export default function EsthemaxPage() {
  return (
    <>
      <PageHero
        eyebrow="شريكنا"
        title="منتجات Esthemax"
        lead="منتجات وأقنعة احترافية من كندا للعناية بالبشرة، نستخدمها في جلساتنا ونوفرها لكِ للاستخدام المنزلي."
      >
        <Image src="/images/esthemax/esthemax_logo.png" alt="Esthemax" width={200} height={60} className="mt-8 h-10 w-auto" />
      </PageHero>
      <section className="section pt-12">
        <div className="container">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
            {products.map((p) => (
              <div key={p.name} className="card overflow-hidden">
                <div className="relative aspect-square bg-white">
                  <Image src={p.image} alt={p.name} fill sizes="(max-width:768px) 50vw, 300px" className="object-contain p-2" />
                </div>
                <p dir="ltr" className="border-t border-line/70 px-4 py-3 text-center font-semibold">{p.name}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-col items-center gap-4 rounded-xl2 bg-gold-light/30 p-8 text-center">
            <Gift className="h-8 w-8 text-gold" />
            <p className="text-xl font-bold">هل تعلمين؟ يمكنك الحصول على منتج Esthemax مقابل نقاطك في نادي الجمال.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/loyalty" className="btn-primary btn-sm">اعرفي المزيد</Link>
              <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm">اسألي عن التوفر</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
