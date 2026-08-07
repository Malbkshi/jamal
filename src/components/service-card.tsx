import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type ServiceCardProps = {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  image_url?: string;
  price?: number;
  href: string;
};

export default function ServiceCard({
  id,
  title,
  description,
  imageUrl,
  image_url,
  price,
  href,
}: ServiceCardProps) {
  const cover = imageUrl || image_url || "/images/services/cleaning.png";

  return (
    <article className="group card-interactive relative flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden bg-raised">
        <Image
          src={cover}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className={`transition-transform duration-700 ease-smooth group-hover:scale-[1.04] ${
            id === "esthemax" ? "bg-white object-contain p-4" : "object-cover"
          }`}
        />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-title leading-snug">
          <Link href={href} className="after:absolute after:inset-0">
            {title}
          </Link>
        </h3>
        <p className="clamp-3 mt-3 flex-1 text-sm leading-relaxed text-muted">{description}</p>

        <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
          {price ? (
            <span className="font-display text-lg font-bold">
              {price}
              <span className="mr-1 text-xs font-medium text-faint">د.ل</span>
            </span>
          ) : (
            <span className="text-sm text-faint">حسب الجلسة</span>
          )}
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
            التفاصيل
            <ArrowLeft size={15} className="transition-transform duration-300 group-hover:-translate-x-1" />
          </span>
        </div>
      </div>
    </article>
  );
}
