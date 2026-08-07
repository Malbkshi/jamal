"use client";

import { useEffect, useState } from "react";
import { Star, User } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { formatDate } from "@/lib/format";

interface Review {
  id: string;
  name: string;
  rating: number;
  review: string;
  response: string | null;
  created_at: string;
}

export default function ReviewList() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    const client = supabase;
    let cancelled = false;

    (async () => {
      const { data, error: readError } = await client
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(10);

      if (cancelled) return;
      if (readError) {
        console.error("Error fetching reviews:", readError);
        setError("حدث خطأ أثناء تحميل الآراء");
      } else {
        setReviews((data ?? []) as Review[]);
      }
      setLoading(false);
    })();

    // Only approved rows reach anonymous visitors — RLS filters the stream too.
    const channel = client
      .channel("reviews-feed")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "reviews" },
        (payload) => setReviews((prev) => [payload.new as Review, ...prev].slice(0, 10)),
      )
      .subscribe();

    return () => {
      cancelled = true;
      client.removeChannel(channel);
    };
  }, []);

  if (loading) return <p className="text-center text-muted">جاري تحميل الآراء...</p>;
  if (error) return <p className="text-center text-red-600">{error}</p>;

  if (reviews.length === 0) {
    return <p className="text-center text-muted">لا توجد آراء حالياً. كوني أول من يشارك رأيها!</p>;
  }

  return (
    <div className="divide-y divide-line">
      {reviews.map((review) => (
        <article key={review.id} className="py-5 first:pt-0">
          <div className="mb-2 flex items-center gap-0.5" aria-label={`${review.rating} من 5`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={14}
                className={i < review.rating ? "fill-amber-400 text-amber-400" : "text-line"}
              />
            ))}
          </div>
          <p className="text-muted">{review.review}</p>

          {review.response && (
            <div className="mt-3 rounded-xl bg-raised p-4">
              <p className="mb-1 text-xs text-faint">رد المركز</p>
              <p className="text-sm">{review.response}</p>
            </div>
          )}

          <footer className="mt-3 flex items-center gap-2 text-xs text-faint">
            <User size={12} />
            <span>{review.name}</span>
            <span aria-hidden>·</span>
            <time dateTime={review.created_at}>{formatDate(review.created_at)}</time>
          </footer>
        </article>
      ))}
    </div>
  );
}
