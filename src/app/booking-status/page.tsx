"use client";

import { useState } from "react";
import { Calendar, Clock, Loader2, Mail, MessageSquare, Phone, Search } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { services as seedServices } from "@/data/services";
import { formatDate } from "@/lib/format";

interface BookingRow {
  id: string;
  service_id: string;
  booking_date: string;
  booking_time: string;
  status: string;
  notes: string | null;
  created_at: string;
}

const STATUS_LABEL: Record<string, string> = {
  pending: "قيد الانتظار",
  confirmed: "مؤكد",
  cancelled: "ملغي",
};

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-900",
  confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-900",
  cancelled: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-200 dark:border-red-900",
};

function serviceTitle(id: string) {
  return seedServices.find((s) => s.id === id)?.title ?? id;
}

export default function BookingStatusPage() {
  const [searchType, setSearchType] = useState<"phone" | "email">("phone");
  const [value, setValue] = useState("");
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setBookings([]);
    setSearched(false);

    if (!supabase) {
      setError("خدمة البحث غير متاحة حالياً.");
      return;
    }
    if (value.trim().length < 6) {
      setError("الرجاء إدخال رقم هاتف أو بريد إلكتروني صحيح.");
      return;
    }

    setLoading(true);
    // Server-side function: matches only the contact given, so the bookings
    // table itself is never readable from the browser.
    const { data, error: rpcError } = await supabase.rpc("find_bookings", {
      contact: value.trim(),
    });
    setLoading(false);
    setSearched(true);

    if (rpcError) {
      console.error(rpcError);
      setError("حدث خطأ أثناء البحث. الرجاء المحاولة مرة أخرى.");
      return;
    }

    setBookings((data ?? []) as BookingRow[]);
  };

  return (
    <div className="shell py-12 md:py-16">
      <header className="mx-auto mb-10 max-w-xl text-center">
        <h1 className="text-headline">البحث عن حالة الحجز</h1>
        <p className="mt-4 text-muted">
          أدخلي رقم الهاتف أو البريد الإلكتروني الذي استخدمته عند الحجز.
        </p>
      </header>

      <form onSubmit={handleSearch} className="card mx-auto max-w-xl space-y-5 p-6 sm:p-8">
        <div className="grid grid-cols-2 gap-2 rounded-full bg-raised p-1">
          {(["phone", "email"] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSearchType(type)}
              aria-pressed={searchType === type}
              className={`rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
                searchType === type ? "bg-surface text-ink shadow-soft" : "text-muted"
              }`}
            >
              {type === "phone" ? "رقم الهاتف" : "البريد الإلكتروني"}
            </button>
          ))}
        </div>

        <div className="relative">
          <label htmlFor="lookup" className="sr-only">
            {searchType === "phone" ? "رقم الهاتف" : "البريد الإلكتروني"}
          </label>
          {searchType === "phone" ? (
            <Phone size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-faint" />
          ) : (
            <Mail size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-faint" />
          )}
          <input
            id="lookup"
            type={searchType === "phone" ? "tel" : "email"}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="field pr-11"
            placeholder={searchType === "phone" ? "أدخلي رقم الهاتف" : "أدخلي البريد الإلكتروني"}
            required
          />
        </div>

        <button type="submit" disabled={loading} className="btn-brand w-full">
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
          {loading ? "جاري البحث..." : "بحث"}
        </button>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
      </form>

      {searched && bookings.length === 0 && !error && (
        <p className="mt-8 text-center text-muted">لم يتم العثور على حجوزات بهذه البيانات.</p>
      )}

      {bookings.length > 0 && (
        <section className="mx-auto mt-10 max-w-xl space-y-4" aria-label="نتائج البحث">
          <h2 className="text-title">حجوزاتك ({bookings.length})</h2>
          {bookings.map((booking) => (
            <article key={booking.id} className="card p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h3 className="text-base font-bold">{serviceTitle(booking.service_id)}</h3>
                <span
                  className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium ${
                    STATUS_STYLE[booking.status] ?? STATUS_STYLE.pending
                  }`}
                >
                  {STATUS_LABEL[booking.status] ?? booking.status}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={14} className="text-brand" />
                  {formatDate(booking.booking_date)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={14} className="text-brand" />
                  {booking.booking_time}
                </span>
              </div>

              {booking.notes && (
                <p className="mt-4 flex items-start gap-2 border-t border-line pt-4 text-sm text-muted">
                  <MessageSquare size={14} className="mt-0.5 shrink-0 text-brand" />
                  {booking.notes}
                </p>
              )}
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
