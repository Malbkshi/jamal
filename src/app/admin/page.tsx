"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  LogOut,
  MessageSquare,
  Newspaper,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { isAdmin, signOut } from "@/lib/auth";
import { formatDate } from "@/lib/format";

type BookingStatus = "pending" | "confirmed" | "cancelled";

interface Booking {
  id: string;
  service_id: string;
  customer_name: string;
  phone_number: string;
  email: string | null;
  booking_date: string;
  booking_time: string;
  notes: string | null;
  status: BookingStatus;
  created_at: string;
}

interface Review {
  id: string;
  name: string;
  rating: number;
  review: string;
  response: string | null;
  approved: boolean;
  created_at: string;
}

const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "قيد الانتظار",
  confirmed: "مؤكد",
  cancelled: "ملغي",
};

const STATUS_STYLE: Record<BookingStatus, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-900",
  confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-900",
  cancelled: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-200 dark:border-red-900",
};

export default function AdminDashboard() {
  const router = useRouter();
  const [authorised, setAuthorised] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | BookingStatus>("all");
  const [responses, setResponses] = useState<Record<string, string>>({});

  const loadData = useCallback(async () => {
    if (!supabase) {
      setError("لم يتم ضبط إعدادات Supabase.");
      setLoading(false);
      return;
    }
    try {
      const [bookingsResult, reviewsResult] = await Promise.all([
        supabase.from("bookings").select("*").order("created_at", { ascending: false }),
        supabase.from("reviews").select("*").order("created_at", { ascending: false }),
      ]);

      if (bookingsResult.error) throw bookingsResult.error;
      if (reviewsResult.error) throw reviewsResult.error;

      setBookings((bookingsResult.data ?? []) as Booking[]);
      setReviews((reviewsResult.data ?? []) as Review[]);
      setError(null);
    } catch (err) {
      console.error("Error fetching admin data:", err);
      setError("حدث خطأ أثناء تحميل البيانات");
    } finally {
      setLoading(false);
    }
  }, []);

  // Gate on auth first, then load — never fetch for a signed-out visitor.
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
      await loadData();
    })();

    return () => {
      cancelled = true;
    };
  }, [loadData, router]);

  const updateBookingStatus = async (id: string, status: BookingStatus) => {
    if (!supabase) return;
    const previous = bookings;
    setBookings((list) => list.map((b) => (b.id === id ? { ...b, status } : b)));

    const { error: updateError } = await supabase.from("bookings").update({ status }).eq("id", id);
    if (updateError) {
      console.error("Error updating booking:", updateError);
      setBookings(previous);
      setError("تعذّر تحديث حالة الحجز");
    }
  };

  const setReviewApproval = async (id: string, approved: boolean) => {
    if (!supabase) return;
    const previous = reviews;
    setReviews((list) => list.map((r) => (r.id === id ? { ...r, approved } : r)));

    const { error: updateError } = await supabase.from("reviews").update({ approved }).eq("id", id);
    if (updateError) {
      console.error("Error updating review:", updateError);
      setReviews(previous);
    }
  };

  const deleteReview = async (id: string) => {
    if (!supabase) return;
    if (!window.confirm("هل تريدين حذف هذه المراجعة نهائياً؟")) return;

    const previous = reviews;
    setReviews((list) => list.filter((r) => r.id !== id));

    const { error: deleteError } = await supabase.from("reviews").delete().eq("id", id);
    if (deleteError) {
      console.error("Error deleting review:", deleteError);
      setReviews(previous);
    }
  };

  const submitResponse = async (reviewId: string) => {
    if (!supabase) return;
    const response = (responses[reviewId] ?? "").trim();
    if (!response) return;

    const { error: updateError } = await supabase
      .from("reviews")
      .update({ response })
      .eq("id", reviewId);

    if (updateError) {
      console.error("Error saving response:", updateError);
      return;
    }
    setReviews((list) => list.map((r) => (r.id === reviewId ? { ...r, response } : r)));
    setResponses((map) => ({ ...map, [reviewId]: "" }));
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace("/admin/login");
  };

  const filtered = bookings.filter((booking) => {
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      (booking.customer_name ?? "").toLowerCase().includes(term) ||
      (booking.phone_number ?? "").includes(term) ||
      (booking.service_id ?? "").toLowerCase().includes(term);
    const matchesStatus = statusFilter === "all" || booking.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const counts = {
    pending: bookings.filter((b) => b.status === "pending").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    reviews: reviews.filter((r) => !r.approved).length,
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
      <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-headline">لوحة التحكم</h1>
          <p className="mt-2 text-sm text-muted">
            {counts.pending} حجز قيد الانتظار · {counts.reviews} مراجعة بانتظار الموافقة
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/articles" className="btn-ghost text-sm">
            <Newspaper size={16} />
            إدارة المقالات
          </Link>
          <button type="button" onClick={handleSignOut} className="btn-ghost text-sm">
            <LogOut size={16} />
            تسجيل الخروج
          </button>
        </div>
      </header>

      {error && (
        <div className="mb-8 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
          {error}
        </div>
      )}

      {/* Bookings */}
      <section className="card mb-12 overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-line p-6 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-title">الحجوزات ({filtered.length})</h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-faint"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="بحث بالاسم أو الهاتف..."
                className="field py-2 pr-9 text-sm"
                aria-label="بحث في الحجوزات"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | BookingStatus)}
              className="field py-2 text-sm"
              aria-label="تصفية حسب الحالة"
            >
              <option value="all">جميع الحالات</option>
              <option value="pending">قيد الانتظار</option>
              <option value="confirmed">مؤكد</option>
              <option value="cancelled">ملغي</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[46rem] text-right text-sm">
            <thead className="bg-raised text-xs uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">الاسم</th>
                <th scope="col" className="px-5 py-3 font-semibold">الهاتف</th>
                <th scope="col" className="px-5 py-3 font-semibold">الخدمة</th>
                <th scope="col" className="px-5 py-3 font-semibold">التاريخ</th>
                <th scope="col" className="px-5 py-3 font-semibold">الوقت</th>
                <th scope="col" className="px-5 py-3 font-semibold">الحالة</th>
                <th scope="col" className="px-5 py-3 font-semibold">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-muted">
                    لا توجد حجوزات مطابقة.
                  </td>
                </tr>
              )}
              {filtered.map((booking) => (
                <tr key={booking.id} className="transition-colors hover:bg-raised/60">
                  <td className="px-5 py-4 font-medium">{booking.customer_name}</td>
                  <td className="px-5 py-4 text-muted" dir="ltr">
                    {booking.phone_number}
                  </td>
                  <td className="px-5 py-4 text-muted">{booking.service_id}</td>
                  <td className="px-5 py-4 text-muted">{formatDate(booking.booking_date)}</td>
                  <td className="px-5 py-4 text-muted">{booking.booking_time}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${
                        STATUS_STYLE[booking.status]
                      }`}
                    >
                      {STATUS_LABEL[booking.status]}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    {booking.status === "pending" ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(booking.id, "confirmed")}
                          title="تأكيد الحجز"
                          aria-label={`تأكيد حجز ${booking.customer_name}`}
                          className="grid h-8 w-8 place-items-center rounded-full border border-line text-emerald-600 hover:border-emerald-500"
                        >
                          <Check size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(booking.id, "cancelled")}
                          title="إلغاء الحجز"
                          aria-label={`إلغاء حجز ${booking.customer_name}`}
                          className="grid h-8 w-8 place-items-center rounded-full border border-line text-red-600 hover:border-red-500"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-faint">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Reviews */}
      <section className="card p-6 sm:p-8">
        <h2 className="mb-6 text-title">المراجعات ({reviews.length})</h2>

        {reviews.length === 0 ? (
          <p className="py-8 text-center text-muted">لا توجد مراجعات بعد.</p>
        ) : (
          <div className="divide-y divide-line">
            {reviews.map((review) => (
              <article key={review.id} className="py-6 first:pt-0">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="font-semibold">{review.name}</span>
                    {!review.approved && (
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs text-amber-700 dark:bg-amber-950 dark:text-amber-200">
                        بانتظار الموافقة
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-0.5" aria-label={`${review.rating} من 5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        className={i < review.rating ? "fill-amber-400 text-amber-400" : "text-line"}
                      />
                    ))}
                  </div>
                </div>

                <p className="mt-3 text-muted">{review.review}</p>
                <p className="mt-2 text-xs text-faint">{formatDate(review.created_at)}</p>

                {review.response ? (
                  <div className="mt-4 rounded-xl bg-raised p-4">
                    <p className="mb-1.5 flex items-center gap-1.5 text-xs text-faint">
                      <MessageSquare size={13} />
                      رد المركز
                    </p>
                    <p className="text-sm">{review.response}</p>
                  </div>
                ) : (
                  <div className="mt-4">
                    <label htmlFor={`response-${review.id}`} className="sr-only">
                      الرد على مراجعة {review.name}
                    </label>
                    <textarea
                      id={`response-${review.id}`}
                      rows={2}
                      value={responses[review.id] ?? ""}
                      onChange={(e) =>
                        setResponses((map) => ({ ...map, [review.id]: e.target.value }))
                      }
                      placeholder="اكتبي ردك هنا..."
                      className="field text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => submitResponse(review.id)}
                      className="btn-ghost mt-2 text-xs"
                    >
                      إرسال الرد
                    </button>
                  </div>
                )}

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setReviewApproval(review.id, !review.approved)}
                    className="btn-ghost text-xs"
                  >
                    {review.approved ? "إخفاء من الموقع" : "الموافقة والنشر"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteReview(review.id)}
                    aria-label={`حذف مراجعة ${review.name}`}
                    className="btn-ghost text-xs text-red-600 hover:border-red-500"
                  >
                    <Trash2 size={14} />
                    حذف
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
