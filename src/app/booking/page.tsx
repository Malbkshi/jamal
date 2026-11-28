import type { Metadata } from 'next';
import { Suspense } from 'react';
import PageHero from '@/components/page-hero';
import BookingForm from './booking-form';

export const metadata: Metadata = {
  title: 'احجزي موعدك',
  description: 'احجزي موعدك في مركز منال الجمال أونلاين واجمعي نقاط نادي الجمال مع كل زيارة.',
};

export default function BookingPage() {
  return (
    <>
      <PageHero
        eyebrow="الحجز"
        title="احجزي موعدك"
        lead="اختاري الخدمة والوقت المناسب، وسنتواصل معكِ لتأكيد الموعد."
      />
      <section className="container py-10 md:py-14">
        <Suspense>
          <BookingForm />
        </Suspense>
      </section>
    </>
  );
}
