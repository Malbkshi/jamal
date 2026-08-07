import type { Article } from "@/data/articles";
import { categoryLabel } from "@/data/articles";
import { stripMarkdown } from "@/components/article-body";

export const SITE = {
  url: process.env.NEXT_PUBLIC_BASE_URL || "https://manalaljamal.com",
  name: "مركز منال الجمال",
  alternateName: "Manal Al Jamal Beauty Center",
  description:
    "مجلة ومركز متخصص في العناية بالبشرة وإزالة الشعر. أخبار مستحضرات التجميل، مراجعات المنتجات، وإرشادات العناية اليومية.",
  logo: "/images/logo.png",
  phone: "+218924275555",
  email: "info@manalaljamal.com",
  city: "طرابلس",
  country: "LY",
  sameAs: [
    "https://instagram.com/manaljcenter",
    "https://m.me/manaljcenter",
  ],
} as const;

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Organisation + local business — emitted once, on the home page. */
export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["BeautySalon", "Organization"],
    "@id": `${SITE.url}/#organization`,
    name: SITE.name,
    alternateName: SITE.alternateName,
    url: SITE.url,
    logo: absoluteUrl(SITE.logo),
    image: absoluteUrl(SITE.logo),
    description: SITE.description,
    telephone: SITE.phone,
    email: SITE.email,
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      addressLocality: SITE.city,
      addressCountry: SITE.country,
    },
    areaServed: { "@type": "City", name: SITE.city },
    sameAs: SITE.sameAs,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
        opens: "10:00",
        closes: "18:00",
      },
    ],
  };
}

/** Site-level search action, so Google can show a sitelinks search box. */
export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE.url}/#website`,
    url: SITE.url,
    name: SITE.name,
    description: SITE.description,
    inLanguage: "ar",
    publisher: { "@id": `${SITE.url}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE.url}/news?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function articleSchema(article: Article) {
  const url = absoluteUrl(`/news/${article.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "@id": `${url}#article`,
    headline: article.title.slice(0, 110),
    description: article.excerpt || stripMarkdown(article.body, 200),
    image: [absoluteUrl(article.cover_image)],
    datePublished: article.published_at,
    dateModified: article.updated_at || article.published_at,
    inLanguage: "ar",
    articleSection: categoryLabel(article.category),
    wordCount: article.body.trim().split(/\s+/).length,
    author: { "@type": "Organization", name: article.author || SITE.name, url: SITE.url },
    publisher: { "@id": `${SITE.url}/#organization` },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    isAccessibleForFree: true,
  };
}

export function breadcrumbSchema(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function itemListSchema(articles: Article[], name: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: articles.map((article, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(`/news/${article.slug}`),
      name: article.title,
    })),
  };
}

export function faqSchema(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function serviceSchema(service: {
  title: string;
  description: string;
  price?: number;
  id: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.description,
    provider: { "@id": `${SITE.url}/#organization` },
    areaServed: { "@type": "City", name: SITE.city },
    url: absoluteUrl(`/services/${service.id}`),
    ...(service.price
      ? {
          offers: {
            "@type": "Offer",
            price: String(service.price),
            priceCurrency: "LYD",
          },
        }
      : {}),
  };
}
