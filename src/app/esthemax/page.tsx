import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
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
        title="منتجات Esthemax"
        lead="منتجات وأقنعة احترافية من كندا للعناية بالبشرة، نستخدمها في جلساتنا ونوفرها لكِ للاستخدام المنزلي."
      >
        <Image src="/images/esthemax/esthemax_logo.png" alt="Esthemax" width={200} height={60} className="mt-10 h-10 w-auto" />
      </PageHero>
      <section style={{ paddingBlock: 'var(--section-gap-s)' }}>
        <div className="container">
          <ul className="m-0 grid list-none grid-cols-2 gap-x-6 gap-y-10 p-0 md:grid-cols-4 md:gap-x-8">
            {products.map((p) => (
              <li key={p.name}>
                <div className="relative aspect-square overflow-hidden rounded-card bg-surface">
                  <Image src={p.image} alt={p.name} fill sizes="(max-width:768px) 50vw, 320px" className="object-contain p-2" />
                </div>
                <p dir="ltr" className="mt-4 text-right font-semibold">
                  {p.name}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="bg-paper-2" style={{ paddingBlock: 'var(--section-gap-s)' }}>
        <div className="container grid items-end gap-10 lg:grid-cols-[7fr_5fr]">
          <h2 className="text-section font-bold">منتج Esthemax هدية مقابل نقاطك في نادي الجمال</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/loyalty" className="btn-primary">
              عن نادي الجمال
            </Link>
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              اسألي عن التوفر
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
