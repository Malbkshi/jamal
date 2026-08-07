import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Award, Check, Heart, Sparkles } from "lucide-react";
import ReviewForm from "@/components/review-form";
import ReviewList from "@/components/review-list";
import JsonLd from "@/components/json-ld";
import { breadcrumbSchema, organizationSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "عن المركز",
  description:
    "تعرّفي على مركز منال الجمال في طرابلس: الرؤية، فريق العمل، الشهادات والاعتمادات في العناية بالبشرة وإزالة الشعر بالليزر.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "عن المركز | مركز منال الجمال",
    description: "مركز متخصص في العناية بالبشرة وإزالة الشعر في طرابلس، ليبيا.",
    url: "/about",
    type: "website",
  },
};

const VALUES = [
  {
    icon: <Award size={20} />,
    title: "الجودة",
    text: "نلتزم بمعايير واضحة في كل جلسة، من التعقيم حتى المتابعة بعد العلاج.",
  },
  {
    icon: <Heart size={20} />,
    title: "الاهتمام",
    text: "نبدأ بالاستماع لحالتك وتاريخ بشرتك قبل اقتراح أي بروتوكول.",
  },
  {
    icon: <Sparkles size={20} />,
    title: "الصدق",
    text: "نوضّح النتائج المتوقعة والمدة الواقعية بدل الوعود المبالغ فيها.",
  },
];

const CERTIFICATIONS = [
  "شهادة اعتماد في العناية بالبشرة",
  "شهادة اعتماد في تقنيات إزالة الشعر بالليزر",
  "شهادة في استعمال البلازما",
  "شهادة جودة المنتجات والخدمات المستخدمة من Esthemax",
  "شهادة اعتماد في تقنيات مكافحة الشيخوخة المتقدمة",
  "شهادة صيدلة معتمدة من الهيئة الصحية البوسنية",
];

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={[
          organizationSchema(),
          breadcrumbSchema([
            { name: "الرئيسية", path: "/" },
            { name: "عن المركز", path: "/about" },
          ]),
        ]}
      />

      <div className="shell py-12 md:py-16">
        {/* Intro */}
        <section className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow mb-3">من نحن</p>
            <h1 className="text-display">عن مركز منال الجمال</h1>
            <p className="mt-6 text-lede text-muted">
              مركز متخصص في العناية بالبشرة وإزالة الشعر، تأسس على يد خبراء في مجال التجميل
              لتقديم خدمات بمعايير عالية في طرابلس.
            </p>
            <p className="mt-4 leading-relaxed text-muted">
              يجمع المركز بين التجهيزات الحديثة وفريق متخصص، مع منهج يقوم على التقييم أولاً ثم
              بناء خطة علاج واقعية لكل حالة على حدة.
            </p>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-raised shadow-lift">
            <Image
              src="/images/hero/hero4.png"
              alt="داخل مركز منال الجمال"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </section>

        {/* Values */}
        <section className="mt-section" aria-labelledby="values-heading">
          <h2 id="values-heading" className="mb-8 text-headline">
            رؤيتنا
          </h2>
          <div className="grid gap-7 sm:grid-cols-3">
            {VALUES.map((value) => (
              <div key={value.title} className="card p-7">
                <span className="mb-5 grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-brand-strong">
                  {value.icon}
                </span>
                <h3 className="text-title">{value.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{value.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Founder */}
        <section className="mt-section" aria-labelledby="founder-heading">
          <h2 id="founder-heading" className="mb-8 text-headline">
            مؤسِّسة المركز
          </h2>
          <div className="card grid gap-8 overflow-hidden md:grid-cols-[1fr_1.6fr]">
            <div className="relative min-h-64 bg-raised">
              <Image
                src="/images/hero/hero5.png"
                alt="مدينا بيجوفيتش، مؤسِّسة مركز منال الجمال"
                fill
                sizes="(max-width: 768px) 100vw, 35vw"
                className="object-cover"
              />
            </div>
            <div className="p-8">
              <h3 className="text-title">مدينا بيجوفيتش</h3>
              <p className="mt-4 leading-relaxed text-muted">
                خبيرة متخصصة في مجال العناية بالبشرة وإزالة الشعر بالليزر، حاصلة على عدة شهادات
                معتمدة من مؤسسات متخصصة في البوسنة والهرسك، وعملت في عدد من المراكز المرموقة قبل
                تأسيس مركز منال الجمال.
              </p>
              <p className="mt-4 leading-relaxed text-muted">
                تؤمن بأن الجمال الحقيقي يبدأ من العناية الصحيحة بالبشرة، وأن النتيجة الجيدة
                تحتاج خطة واضحة ووقتاً كافياً — لا وعوداً سريعة.
              </p>
            </div>
          </div>
        </section>

        {/* Certifications */}
        <section className="mt-section" aria-labelledby="certs-heading">
          <h2 id="certs-heading" className="mb-8 text-headline">
            شهاداتنا واعتماداتنا
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {CERTIFICATIONS.map((cert) => (
              <li key={cert} className="card flex items-start gap-3 p-5">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-soft">
                  <Check size={12} className="text-brand-strong" />
                </span>
                <span className="text-sm text-muted">{cert}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Reviews */}
        <section className="mt-section" aria-labelledby="reviews-heading">
          <h2 id="reviews-heading" className="mb-8 text-headline">
            آراء عميلاتنا
          </h2>
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="card p-7">
              <h3 className="mb-6 text-title">شاركينا رأيك</h3>
              <ReviewForm />
            </div>
            <div className="card p-7">
              <h3 className="mb-6 text-title">ما قيل عنّا</h3>
              <ReviewList />
            </div>
          </div>
        </section>

        <div className="mt-section text-center">
          <Link href="/booking" className="btn-brand">
            احجزي موعدك
          </Link>
        </div>
      </div>
    </>
  );
}
