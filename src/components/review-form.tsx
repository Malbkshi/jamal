"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function ReviewForm() {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [name, setName] = useState("");
  const [review, setReview] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!rating) {
      setError("الرجاء اختيار تقييم");
      return;
    }
    if (!supabase) {
      setError("خدمة المراجعات غير متاحة حالياً.");
      return;
    }

    const { error: insertError } = await supabase
      .from("reviews")
      .insert([{ name: name.trim(), rating, review: review.trim() }]);

    if (insertError) {
      console.error("Error submitting review:", insertError);
      setError("حدث خطأ أثناء إرسال رأيك. الرجاء المحاولة مرة أخرى.");
      return;
    }

    setSubmitted(true);
    setRating(0);
    setName("");
    setReview("");
  };

  if (submitted) {
    return (
      <div className="rounded-2xl bg-brand-soft p-6 text-center">
        <p className="font-semibold text-brand-strong">شكراً لك على مشاركة رأيك</p>
        <p className="mt-2 text-sm text-muted">
          سيظهر تعليقك بعد مراجعته من فريق المركز.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <fieldset>
        <legend className="field-label">تقييمك</legend>
        <div className="flex gap-1" onMouseLeave={() => setHovered(0)}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHovered(star)}
              aria-label={`${star} من 5 نجوم`}
              aria-pressed={rating === star}
              className="rounded p-0.5"
            >
              <Star
                size={26}
                className={
                  star <= (hovered || rating)
                    ? "fill-amber-400 text-amber-400"
                    : "text-line"
                }
              />
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="review-name" className="field-label">
          اسمك
        </label>
        <input
          type="text"
          id="review-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="field"
          placeholder="أدخلي اسمك"
          required
        />
      </div>

      <div>
        <label htmlFor="review-text" className="field-label">
          رأيك
        </label>
        <textarea
          id="review-text"
          rows={4}
          value={review}
          onChange={(e) => setReview(e.target.value)}
          className="field"
          placeholder="اكتبي رأيك هنا..."
          required
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <button type="submit" className="btn-brand w-full">
        إرسال
      </button>
    </form>
  );
}
