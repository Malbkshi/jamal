"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Pencil, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { isAdmin } from "@/lib/auth";
import { categoryLabel, type Article } from "@/data/articles";
import { formatDate } from "@/lib/format";

export default function AdminArticlesPage() {
  const router = useRouter();
  const [authorised, setAuthorised] = useState(false);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!supabase) {
      setError("لم يتم ضبط إعدادات Supabase.");
      setLoading(false);
      return;
    }
    const { data, error: readError } = await supabase
      .from("articles")
      .select("*")
      .order("published_at", { ascending: false });

    if (readError) {
      console.error(readError);
      setError("تعذّر تحميل المقالات. تأكدي من تنفيذ ملفات الترحيل في Supabase.");
    } else {
      setArticles((data ?? []) as Article[]);
      setError(null);
    }
    setLoading(false);
  }, []);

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
      await load();
    })();
    return () => {
      cancelled = true;
    };
  }, [load, router]);

  const remove = async (id: string, title: string) => {
    if (!supabase) return;
    if (!window.confirm(`حذف «${title}» نهائياً؟`)) return;

    const previous = articles;
    setArticles((list) => list.filter((a) => a.id !== id));

    const { error: deleteError } = await supabase.from("articles").delete().eq("id", id);
    if (deleteError) {
      console.error(deleteError);
      setArticles(previous);
      setError("تعذّر حذف المقال.");
    }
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
      <Link href="/admin" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-brand">
        <ArrowRight size={15} />
        لوحة التحكم
      </Link>

      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-headline">المقالات</h1>
          <p className="mt-2 text-sm text-muted">{articles.length} مقالاً منشوراً</p>
        </div>
        <Link href="/admin/articles/new" className="btn-brand text-sm">
          <Plus size={16} />
          مقال جديد
        </Link>
      </header>

      {error && (
        <div className="mb-8 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
          {error}
        </div>
      )}

      {articles.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-muted">
            لا توجد مقالات في قاعدة البيانات بعد. يعرض الموقع حالياً المقالات الافتراضية
            المضمّنة في الكود.
          </p>
          <Link href="/admin/articles/new" className="btn-brand mt-6 text-sm">
            اكتبي أول مقال
          </Link>
        </div>
      ) : (
        <div className="card divide-y divide-line overflow-hidden">
          {articles.map((article) => {
            const scheduled = new Date(article.published_at) > new Date();
            return (
              <div key={article.id} className="flex flex-wrap items-center gap-4 p-5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="eyebrow">{categoryLabel(article.category)}</span>
                    {article.featured && (
                      <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[0.65rem] font-semibold text-brand-strong">
                        مميّز
                      </span>
                    )}
                    {scheduled && (
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[0.65rem] font-semibold text-amber-700 dark:bg-amber-950 dark:text-amber-200">
                        مجدول
                      </span>
                    )}
                  </div>
                  <h2 className="clamp-1 mt-1 font-display text-base font-bold">{article.title}</h2>
                  <p className="mt-1 text-xs text-faint">
                    {formatDate(article.published_at)} · /news/{article.slug}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/admin/articles/${article.id}`}
                    className="btn-ghost text-xs"
                    aria-label={`تحرير ${article.title}`}
                  >
                    <Pencil size={14} />
                    تحرير
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(article.id, article.title)}
                    className="btn-ghost text-xs text-red-600 hover:border-red-500"
                    aria-label={`حذف ${article.title}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
