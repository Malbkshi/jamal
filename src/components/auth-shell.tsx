import Image from 'next/image';
import { Gift, Star, Users } from 'lucide-react';
import { WELCOME_POINTS, REFERRAL_POINTS } from '@/lib/loyalty';

export default function AuthShell({ title, lead, children }: { title: string; lead: string; children: React.ReactNode }) {
  return (
    <section className="container grid items-stretch gap-8 py-10 md:py-16 lg:grid-cols-2">
      <div className="card min-w-0 p-5 sm:p-7 md:p-10">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-2 text-ink-soft">{lead}</p>
        <div className="mt-8">{children}</div>
      </div>
      <div className="relative hidden overflow-hidden rounded-xl2 lg:block">
        <Image src="/images/hero/hero2.png" alt="" fill sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--shade-80)] via-[var(--shade-20)] to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-10 text-white">
          <p className="font-display text-3xl font-bold text-white">نادي الجمال</p>
          <ul className="mt-5 space-y-3 text-white">
            <li className="flex items-center gap-3"><Gift className="h-5 w-5" /> {WELCOME_POINTS} نقطة هدية عند التسجيل</li>
            <li className="flex items-center gap-3"><Star className="h-5 w-5" /> نقطة لكل دينار مع كل زيارة</li>
            <li className="flex items-center gap-3"><Users className="h-5 w-5" /> {REFERRAL_POINTS} نقطة لكل صديقة تدعينها</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
