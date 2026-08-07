import Link from "next/link";
import Image from "next/image";
import { Clock } from "lucide-react";
import type { Article } from "@/data/articles";
import { categoryLabel } from "@/data/articles";
import { formatDate, isoDate } from "@/lib/format";

type Variant = "default" | "feature" | "compact" | "list";

interface Props {
  article: Article;
  variant?: Variant;
  priority?: boolean;
  /** Heading level, so each page keeps a valid outline for crawlers. */
  as?: "h2" | "h3";
}

function Meta({ article, className = "" }: { article: Article; className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-faint ${className}`}>
      <time dateTime={isoDate(article.published_at)}>{formatDate(article.published_at)}</time>
      <span aria-hidden>·</span>
      <span className="inline-flex items-center gap-1">
        <Clock size={12} />
        {article.read_minutes} دقائق قراءة
      </span>
    </div>
  );
}

export default function ArticleCard({
  article,
  variant = "default",
  priority = false,
  as: Heading = "h2",
}: Props) {
  const href = `/news/${article.slug}`;

  if (variant === "list") {
    return (
      <article className="group flex items-start gap-4 py-5">
        <div className="relative aspect-square w-20 shrink-0 overflow-hidden rounded-xl bg-raised sm:w-24">
          <Image
            src={article.cover_image}
            alt=""
            fill
            sizes="96px"
            className="object-cover transition-transform duration-700 ease-smooth group-hover:scale-105"
          />
        </div>
        <div className="min-w-0 flex-1">
          <span className="eyebrow">{categoryLabel(article.category)}</span>
          <Heading className="mt-1.5 text-base leading-snug">
            <Link href={href} className="clamp-2 after:absolute after:inset-0">
              {article.title}
            </Link>
          </Heading>
          <Meta article={article} className="mt-2" />
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="group relative">
        <Link href={href} className="block">
          <div className="relative mb-4 aspect-[4/3] overflow-hidden rounded-2xl bg-raised">
            <Image
              src={article.cover_image}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-700 ease-smooth group-hover:scale-[1.04]"
            />
          </div>
          <span className="eyebrow">{categoryLabel(article.category)}</span>
          <Heading className="mt-2 text-title leading-snug">
            <span className="clamp-2">{article.title}</span>
          </Heading>
          <Meta article={article} className="mt-3" />
        </Link>
      </article>
    );
  }

  if (variant === "feature") {
    return (
      <article className="group relative isolate overflow-hidden rounded-3xl bg-ink">
        <Link href={href} className="block">
          <div className="relative aspect-[4/5] sm:aspect-[16/10]">
            <Image
              src={article.cover_image}
              alt=""
              fill
              priority={priority}
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover opacity-85 transition-transform duration-[900ms] ease-smooth group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
          </div>
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-9">
            <span className="mb-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
              {categoryLabel(article.category)}
            </span>
            <Heading className="max-w-2xl text-headline !text-white">
              <span className="clamp-3">{article.title}</span>
            </Heading>
            <p className="clamp-2 mt-3 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
              {article.excerpt}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/60">
              <time dateTime={isoDate(article.published_at)}>
                {formatDate(article.published_at)}
              </time>
              <span aria-hidden>·</span>
              <span>{article.read_minutes} دقائق قراءة</span>
            </div>
          </div>
        </Link>
      </article>
    );
  }

  return (
    <article className="group card-interactive relative flex h-full flex-col overflow-hidden">
      <Link href={href} className="flex h-full flex-col">
        <div className="relative aspect-[16/10] overflow-hidden bg-raised">
          <Image
            src={article.cover_image}
            alt=""
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-smooth group-hover:scale-[1.04]"
          />
        </div>
        <div className="flex flex-1 flex-col p-6">
          <span className="eyebrow">{categoryLabel(article.category)}</span>
          <Heading className="mt-2 text-title leading-snug">
            <span className="clamp-2">{article.title}</span>
          </Heading>
          <p className="clamp-3 mt-3 flex-1 text-sm leading-relaxed text-muted">{article.excerpt}</p>
          <Meta article={article} className="mt-5" />
        </div>
      </Link>
    </article>
  );
}
