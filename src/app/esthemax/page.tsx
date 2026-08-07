import type { Metadata } from "next";
import Link from "next/link";
import EsthemaxProducts from "@/components/EsthemaxProducts";
import JsonLd from "@/components/json-ld";
import { breadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "منتجات Esthemax",
  description:
    "منتجات Esthemax المهنية المستخدمة في جلسات مركز منال الجمال: أقنعة الهيدروجيلي، كريمات التدليك، وجل التقشير.",
  alternates: { canonical: "/esthemax" },
  openGraph: {
    title: "منتجات Esthemax | مركز منال الجمال",
    description: "المنتجات المهنية المستخدمة داخل جلسات المركز.",
    url: "/esthemax",
    type: "website",
  },
};

export default function EsthemaxPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "الرئيسية", path: "/" },
          { name: "منتجات Esthemax", path: "/esthemax" },
        ])}
      />

      <div className="shell py-12 md:py-16">
        <header className="mx-auto mb-14 max-w-2xl text-center">
          <p className="eyebrow mb-3">منتجات مهنية</p>
          <h1 className="text-display">Esthemax</h1>
          <p className="mt-5 text-lede text-muted">
            مجموعة المنتجات المهنية المستخدمة داخل جلسات المركز، مختارة حسب نوع البشرة
            والبروتوكول المناسب لكل حالة.
          </p>
        </header>

        <EsthemaxProducts />

        <div className="mt-section text-center">
          <Link href="/booking" className="btn-brand">
            احجزي جلسة Esthemax
          </Link>
        </div>
      </div>
    </>
  );
}
