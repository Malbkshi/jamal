"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, Save } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { isAdmin } from "@/lib/auth";
import { ARTICLE_CATEGORIES, type Article, type CategorySlug } from "@/data/articles";
import { readingMinutes, slugify } from "@/lib/format";
import ArticleBody from "@/components/article-body";

const COVER_PRESETS = [
  "/images/services/cleaning.png",
  "/images/services/antiaging.png",
  "/images/services/hairremoval.png",
  "/images/services/plazma.png",
  "/images/services/pride.png",
  "/images/services/esthemax.png",
  "/images/hero/hero1.png",
  "/images/hero/hero2.png",
  "/images/hero/hero3.png",
  "/images/esthemax/gold-mask.jpg",
  "/images/esthemax/charcoal-mask.jpg",
  "/images/esthemax/blue-glacier.jpg",
];

type Draft = {
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  category: CategorySlug;
  cover_image: string;
  author: string;
  featured: boolean;
  published_at: string;
};

const EMPTY: Draft = {
  title: "",
  slug: "",
  excerpt: "",
  body: "",
  category: "skincare",
  cover_image: COVER_PRESETS[0],
  author: "تحرير مركز منال الجمال",
  featured: false,
  published_at: new Date().toISOString().slice(0, 16),
};

export default function ArticleEditor({ articleId }: { articleId?: string }) {
  const router = useRouter();
  const isNew = !articleId;

  const [authorised, setAuthorised] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!isNew);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const ok = await isAdmin();
      if (cancelled) return;
      if (!ok) {
        router.replace("/admin/login");
        return;
      }
      setAuthorised(true);

      if (isNew || !supabase) {
        setLoading(false);
        return;
      }

      const { data, error: readError } = await supabase
        .from("articles")
        .select("*")
        .eq("id", articleId)
        .maybeSingle();

      if (cancelled) return;

      if (readError || !data) {
        setError("تعذّر تحميل المقال.");
      } else {
        const article = data as Article;
        setDraft({
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt,
          body: article.body,
          category: article.category,
          cover_image: article.cover_image,
          author: article.author,
          featured: article.featured,
          published_at: new Date(article.published_at).toISOString().slice(0, 16),
        });
      }
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [articleId, isNew, router]);

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const minutes = useMemo(() => readingMinutes(draft.body || ""), [draft.body]);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!supabase) {
      setError("لم يتم ضبط إعدادات Supabase.");
      return;
    }
    if (!draft.title.trim()) {
      setError("العنوان مطلوب.");
      return;
    }

    const slug = (draft.slug.trim() || slugify(draft.title)).slice(0, 120);
    if (!slug) {
      setError("تعذّر توليد رابط للمقال. اكتبي الرابط يدوياً.");
      return;
    }

    setSaving(true);

    const payload = {
      title: draft.title.trim(),
      slug,
      excerpt: draft.excerpt.trim(),
      body: draft.body,
      category: draft.category,
      cover_image: draft.cover_image,
      author: draft.author.trim() || "تحرير مركز منال الجمال",
      featured: draft.featured,
      read_minutes: minutes,
      published_at: new Date(draft.published_at).toISOString(),
    };

    const { error: writeError } = isNew
      ? await supabase.from("articles").insert(payload)
      : await supabase.from("articles").update(payload).eq("id", articleId!);

    setSaving(false);

    if (writeError) {
      console.error(writeError);
      setError(
        writeError.code === "23505"
          ? "هذا الرابط مستخدم في مقال آخر. اختاري رابطاً مختلفاً."
          : "تعذّر حفظ المقال. تحققي من صلاحياتك ومن تنفيذ ملفات الترحيل.",
      );
      return;
    }

    router.push("/admin/articles");
    router.refresh();
  };

  if (!authorised || loading) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <p className="text-muted">جاري التحميل...</p>
      </div>
    );
  }

  return (
    <div className="shell py-12">
      <Link
        href="/admin/articles"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-brand"
      >
        <ArrowRight size={15} />
        كل المقالات
      </Link>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-headline">{isNew ? "مقال جديد" : "تحرير المقال"}</h1>
        <button type="button" onClick={() => setPreview((v) => !v)} className="btn-ghost text-sm">
          <Eye size={16} />
          {preview ? "العودة إلى التحرير" : "معاينة"}
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
          {error}
        </div>
      )}

      {preview ? (
        <article className="card mx-auto max-w-prose p-8">
          <span className="eyebrow">
            {ARTICLE_CATEGORIES.find((c) => c.slug === draft.category)?.label}
          </span>
          <h2 className="mt-3 text-headline">{draft.title || "بدون عنوان"}</h2>
          <p className="mt-4 text-lede text-muted">{draft.excerpt}</p>
          <hr className="my-8 border-line" />
          <ArticleBody body={draft.body} />
        </article>
      ) : (
        <form onSubmit={save} className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-6">
            <div>
              <label htmlFor="title" className="field-label">
                العنوان
              </label>
              <input
                id="title"
                value={draft.title}
                onChange={(e) => {
                  update("title", e.target.value);
                  if (!slugTouched) update("slug", slugify(e.target.value));
                }}
                className="field text-lg"
                required
              />
            </div>

            <div>
              <label htmlFor="slug" className="field-label">
                الرابط (slug)
              </label>
              <input
                id="slug"
                value={draft.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  update("slug", e.target.value);
                }}
                dir="ltr"
                className="field font-mono text-sm"
                placeholder="my-article-title"
              />
              <p className="mt-1.5 text-xs text-faint">
                يظهر في العنوان: /news/{draft.slug || "..."}
              </p>
            </div>

            <div>
              <label htmlFor="excerpt" className="field-label">
                المقدمة (تظهر في نتائج البحث)
              </label>
              <textarea
                id="excerpt"
                rows={3}
                value={draft.excerpt}
                onChange={(e) => update("excerpt", e.target.value)}
                maxLength={200}
                className="field"
              />
              <p className="mt-1.5 text-xs text-faint">{draft.excerpt.length} / 200 حرف</p>
            </div>

            <div>
              <label htmlFor="body" className="field-label">
                نص المقال
              </label>
              <textarea
                id="body"
                rows={22}
                value={draft.body}
                onChange={(e) => update("body", e.target.value)}
                className="field font-mono text-sm leading-relaxed"
                placeholder={"## عنوان فرعي\n\nفقرة عادية.\n\n- عنصر قائمة\n- عنصر آخر\n\n> اقتباس\n\n**نص عريض**"}
              />
              <p className="mt-1.5 text-xs text-faint">
                تنسيق Markdown مبسّط: ## عنوان، - قائمة، &gt; اقتباس، **عريض**. زمن القراءة
                المقدَّر: {minutes} دقائق.
              </p>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="card space-y-5 p-5">
              <div>
                <label htmlFor="category" className="field-label">
                  القسم
                </label>
                <select
                  id="category"
                  value={draft.category}
                  onChange={(e) => update("category", e.target.value as CategorySlug)}
                  className="field"
                >
                  {ARTICLE_CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="author" className="field-label">
                  الكاتب
                </label>
                <input
                  id="author"
                  value={draft.author}
                  onChange={(e) => update("author", e.target.value)}
                  className="field"
                />
              </div>

              <div>
                <label htmlFor="published" className="field-label">
                  تاريخ النشر
                </label>
                <input
                  id="published"
                  type="datetime-local"
                  value={draft.published_at}
                  onChange={(e) => update("published_at", e.target.value)}
                  className="field"
                />
                <p className="mt-1.5 text-xs text-faint">
                  التاريخ المستقبلي يبقي المقال مخفياً حتى موعده.
                </p>
              </div>

              <label className="flex items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={draft.featured}
                  onChange={(e) => update("featured", e.target.checked)}
                  className="h-4 w-4 rounded border-line accent-[rgb(var(--c-brand))]"
                />
                مقال مميّز في الصفحة الرئيسية
              </label>
            </div>

            <div className="card p-5">
              <span className="field-label">صورة الغلاف</span>
              <div className="grid grid-cols-3 gap-2">
                {COVER_PRESETS.map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => update("cover_image", src)}
                    aria-label={`اختيار الصورة ${src}`}
                    aria-pressed={draft.cover_image === src}
                    className={`relative aspect-square overflow-hidden rounded-lg border-2 transition-colors ${
                      draft.cover_image === src ? "border-brand" : "border-transparent"
                    }`}
                  >
                    {/* Preset thumbnails are local files; plain img keeps the grid light. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>
              <input
                value={draft.cover_image}
                onChange={(e) => update("cover_image", e.target.value)}
                dir="ltr"
                className="field mt-3 font-mono text-xs"
                aria-label="مسار صورة الغلاف"
              />
            </div>

            <button type="submit" disabled={saving} className="btn-brand w-full">
              <Save size={16} />
              {saving ? "جاري الحفظ..." : isNew ? "نشر المقال" : "حفظ التعديلات"}
            </button>
          </aside>
        </form>
      )}
    </div>
  );
}
