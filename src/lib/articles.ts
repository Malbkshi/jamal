import { supabase } from "./supabase";
import { articles as seedArticles, type Article } from "@/data/articles";

export type { Article };

const TABLE = "articles";
const SELECT =
  "id, slug, title, excerpt, body, category, cover_image, author, read_minutes, featured, published_at, created_at, updated_at";

function byNewest(a: Article, b: Article) {
  return new Date(b.published_at).getTime() - new Date(a.published_at).getTime();
}

/** Seed data stands in whenever Supabase is unset, unreachable, or empty. */
function fallback(): Article[] {
  return [...seedArticles].sort(byNewest);
}

export async function getArticles(options?: {
  category?: string;
  limit?: number;
  excludeSlug?: string;
}): Promise<Article[]> {
  const { category, limit, excludeSlug } = options ?? {};

  let list: Article[] | null = null;

  if (supabase) {
    try {
      let query = supabase
        .from(TABLE)
        .select(SELECT)
        .lte("published_at", new Date().toISOString())
        .order("published_at", { ascending: false });

      if (category) query = query.eq("category", category);
      if (excludeSlug) query = query.neq("slug", excludeSlug);
      if (limit) query = query.limit(limit);

      const { data, error } = await query;
      if (error) throw error;
      if (data && data.length > 0) list = data as Article[];
    } catch (error) {
      console.error("[articles] Supabase read failed, using seed data:", error);
    }
  }

  if (!list) {
    list = fallback();
    if (category) list = list.filter((a) => a.category === category);
    if (excludeSlug) list = list.filter((a) => a.slug !== excludeSlug);
    if (limit) list = list.slice(0, limit);
  }

  return list;
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from(TABLE)
        .select(SELECT)
        .eq("slug", slug)
        .lte("published_at", new Date().toISOString())
        .maybeSingle();

      if (error) throw error;
      if (data) return data as Article;
    } catch (error) {
      console.error("[articles] Supabase read failed, using seed data:", error);
    }
  }

  return seedArticles.find((a) => a.slug === slug) ?? null;
}

export async function getFeaturedArticles(limit = 3): Promise<Article[]> {
  const all = await getArticles();
  const featured = all.filter((a) => a.featured);
  // Top up with the newest articles so the layout is never short.
  const rest = all.filter((a) => !a.featured);
  return [...featured, ...rest].slice(0, limit);
}

/** Articles in the same category, falling back to the newest overall. */
export async function getRelatedArticles(article: Article, limit = 3): Promise<Article[]> {
  const sameCategory = await getArticles({
    category: article.category,
    excludeSlug: article.slug,
    limit,
  });
  if (sameCategory.length >= limit) return sameCategory;

  const filler = (await getArticles({ excludeSlug: article.slug, limit: limit + 3 })).filter(
    (a) => !sameCategory.some((s) => s.slug === a.slug),
  );
  return [...sameCategory, ...filler].slice(0, limit);
}

export async function getAllArticleSlugs(): Promise<{ slug: string; updated_at: string }[]> {
  const all = await getArticles();
  return all.map((a) => ({ slug: a.slug, updated_at: a.updated_at || a.published_at }));
}
