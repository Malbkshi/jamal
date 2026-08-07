import type { Metadata } from "next";
import { FaInstagram, FaFacebook, FaWhatsapp } from "react-icons/fa";
import { Mail, MapPin, Phone } from "lucide-react";
import ContactForm from "@/components/contact-form";
import JsonLd from "@/components/json-ld";
import { breadcrumbSchema, organizationSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "اتصلي بنا",
  description:
    "تواصلي مع مركز منال الجمال في طرابلس للاستفسار أو حجز موعد — هاتف، واتساب، بريد إلكتروني، والموقع على الخريطة.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "اتصلي بنا | مركز منال الجمال",
    description: "تواصلي معنا للاستفسار أو حجز موعد في طرابلس، ليبيا.",
    url: "/contact",
    type: "website",
  },
};

const CONTACTS = [
  {
    icon: <Phone size={18} />,
    label: "رقم الهاتف",
    value: "+218 92 427 5555",
    href: "tel:+218924275555",
    ltr: true,
  },
  {
    icon: <FaWhatsapp size={18} />,
    label: "واتساب",
    value: "تواصلي معنا مباشرة",
    href: "https://wa.me/218924275555",
    ltr: false,
  },
  {
    icon: <Mail size={18} />,
    label: "البريد الإلكتروني",
    value: "info@manalaljamal.com",
    href: "mailto:info@manalaljamal.com",
    ltr: true,
  },
  {
    icon: <MapPin size={18} />,
    label: "العنوان",
    value: "طرابلس، ليبيا",
    href: "https://maps.app.goo.gl/9eSQqZo6Km4k47b47",
    ltr: false,
  },
];

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={[
          organizationSchema(),
          breadcrumbSchema([
            { name: "الرئيسية", path: "/" },
            { name: "اتصلي بنا", path: "/contact" },
          ]),
        ]}
      />

      <div className="shell py-12 md:py-16">
        <header className="mx-auto mb-14 max-w-2xl text-center">
          <p className="eyebrow mb-3">تواصل</p>
          <h1 className="text-display">اتصلي بنا</h1>
          <p className="mt-5 text-lede text-muted">
            نجيب على استفساراتك خلال ساعات العمل، من السبت إلى الخميس.
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-2">
          <section aria-labelledby="contact-info">
            <h2 id="contact-info" className="mb-6 text-title">
              معلومات التواصل
            </h2>

            <ul className="space-y-3">
              {CONTACTS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    {...(item.href.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="card-interactive flex items-center gap-4 p-5"
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-strong">
                      {item.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs text-faint">{item.label}</span>
                      <span
                        className="block font-medium"
                        {...(item.ltr ? { dir: "ltr" as const } : {})}
                      >
                        {item.value}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <h2 className="mb-4 text-title">تابعينا</h2>
              <div className="flex gap-3">
                <a
                  href="https://instagram.com/manaljcenter"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="انستغرام"
                  className="grid h-12 w-12 place-items-center rounded-full border border-line text-muted transition-colors hover:border-brand hover:text-brand"
                >
                  <FaInstagram size={20} />
                </a>
                <a
                  href="https://m.me/manaljcenter"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="فيسبوك"
                  className="grid h-12 w-12 place-items-center rounded-full border border-line text-muted transition-colors hover:border-brand hover:text-brand"
                >
                  <FaFacebook size={20} />
                </a>
              </div>
            </div>

            <div className="card mt-8 overflow-hidden">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3427.4402522316945!2d13.18027757593162!3d32.85444997426151!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x13a893613eb6b545%3A0x52f9bd5c6a65ae0!2sManal%20Beauty%20Center!5e0!3m2!1sen!2sus!4v1703863156951!5m2!1sen!2sus"
                width="100%"
                height="320"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="موقع مركز منال الجمال على الخريطة"
                className="block"
              />
            </div>
          </section>

          <section aria-labelledby="contact-form-heading">
            <div className="card p-6 sm:p-8 lg:sticky lg:top-28">
              <h2 id="contact-form-heading" className="mb-6 text-title">
                راسلينا
              </h2>
              <ContactForm />
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
