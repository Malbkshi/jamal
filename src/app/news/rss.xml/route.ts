import { getArticles } from "@/lib/articles";
import { categoryLabel } from "@/data/articles";
import { stripMarkdown } from "@/components/article-body";
import { absoluteUrl, SITE } from "@/lib/seo";

export const revalidate = 1800;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const articles = await getArticles({ limit: 30 });
  const updated = articles[0]?.published_at ?? new Date().toISOString();

  const items = articles
    .map((article) => {
      const url = absoluteUrl(`/news/${article.slug}`);
      return `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(article.excerpt || stripMarkdown(article.body, 240))}</description>
      <category>${escapeXml(categoryLabel(article.category))}</category>
      <pubDate>${new Date(article.published_at).toUTCString()}</pubDate>
      <enclosure url="${escapeXml(absoluteUrl(article.cover_image))}" type="image/jpeg" />
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE.name)} — أخبار التجميل والعناية بالبشرة</title>
    <link>${SITE.url}/news</link>
    <description>${escapeXml(SITE.description)}</description>
    <language>ar</language>
    <lastBuildDate>${new Date(updated).toUTCString()}</lastBuildDate>
    <atom:link href="${SITE.url}/news/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
    },
  });
}
