import type { Metadata } from "next";
import { getServices } from "@/lib/services";
import BookingForm from "@/components/booking-form";
import JsonLd from "@/components/json-ld";
import { breadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "حجز موعد",
  description:
    "احجزي موعدك في مركز منال الجمال للعناية بالبشرة وإزالة الشعر في طرابلس — اختاري الخدمة والتاريخ والوقت المناسب لك.",
  alternates: { canonical: "/booking" },
  openGraph: {
    title: "حجز موعد | مركز منال الجمال",
    description: "احجزي موعدك أونلاين في دقائق.",
    url: "/booking",
    type: "website",
  },
};

interface BookingPageProps {
  // Accept both `service` and the legacy `serviceId` query key.
  searchParams: Promise<{ service?: string; serviceId?: string }>;
}

export default async function BookingPage({ searchParams }: BookingPageProps) {
  const services = await getServices();
  const params = await searchParams;
  const requested = params.service || params.serviceId;
  const selected = requested ? services.find((s) => s.id === requested) : null;

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "الرئيسية", path: "/" },
          { name: "حجز موعد", path: "/booking" },
        ])}
      />

      <div className="shell py-12 md:py-16">
        <header className="mx-auto mb-10 max-w-xl text-center">
          <p className="eyebrow mb-3">حجز أونلاين</p>
          <h1 className="text-display">احجزي موعدك</h1>
          <p className="mt-5 text-lede text-muted">
            اختاري الخدمة والوقت المناسب، وسنتواصل معك لتأكيد الموعد.
          </p>
          {selected && (
            <p className="mt-4 inline-flex rounded-full bg-brand-soft px-4 py-2 text-sm text-brand-strong">
              الخدمة المختارة: {selected.title}
            </p>
          )}
        </header>

        <BookingForm serviceId={selected?.id} />
      </div>
    </>
  );
}
