"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Clock, Mail, MessageSquare, Phone, Search, Trash2, User } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Service } from "@/data/services";
import { services as seedServices } from "@/data/services";

const TIME_SLOTS = [
  "10:00 صباحاً", "10:30 صباحاً", "11:00 صباحاً", "11:30 صباحاً",
  "12:00 مساءً", "12:30 مساءً", "01:00 مساءً", "01:30 مساءً",
  "02:00 مساءً", "02:30 مساءً", "03:00 مساءً", "03:30 مساءً",
  "04:00 مساءً", "04:30 مساءً", "05:00 مساءً", "05:30 مساءً",
];

/** Local calendar date as YYYY-MM-DD — toISOString() would shift the day. */
function localDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function toAmPm(arabicTime: string): string {
  const match = arabicTime.match(/(\d+):(\d+)\s+(صباحاً|مساءً)/);
  if (!match) throw new Error("صيغة الوقت غير صحيحة");

  const [, hours, minutes, period] = match;
  let hoursNum = parseInt(hours, 10);
  if (period === "مساءً" && hoursNum !== 12) hoursNum += 12;
  if (period === "صباحاً" && hoursNum === 12) hoursNum = 0;

  return `${String(hoursNum).padStart(2, "0")}:${minutes}`;
}

export default function BookingForm({ serviceId }: { serviceId?: string }) {
  const [services, setServices] = useState<Service[]>(seedServices);
  const [selected, setSelected] = useState<Service[]>([]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!supabase) return;
      const { data, error: readError } = await supabase.from("services").select("*").order("id");
      if (cancelled || readError || !data || data.length === 0) return;
      setServices(data as Service[]);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Preselect the service the visitor arrived from.
  useEffect(() => {
    if (!serviceId) return;
    const match = services.find((s) => s.id === serviceId);
    if (match) setSelected((current) => (current.length ? current : [match]));
  }, [serviceId, services]);

  const addService = (id: string) => {
    const service = services.find((s) => s.id === id);
    if (service && !selected.some((s) => s.id === id)) setSelected([...selected, service]);
  };

  const removeService = (id: string) => setSelected(selected.filter((s) => s.id !== id));

  const total = selected.reduce((sum, service) => sum + Number(service.price || 0), 0);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!supabase) {
      setError("خدمة الحجز غير متاحة حالياً. تواصلي معنا عبر واتساب.");
      return;
    }
    if (selected.length === 0) {
      setError("الرجاء اختيار خدمة واحدة على الأقل");
      return;
    }
    if (!name.trim()) return setError("الرجاء إدخال الاسم");
    if (!phone.trim()) return setError("الرجاء إدخال رقم الهاتف");
    if (!date) return setError("الرجاء اختيار التاريخ");
    if (!time) return setError("الرجاء اختيار الوقت");

    setLoading(true);
    try {
      const bookingTime = toAmPm(time);
      const rows = selected.map((service) => ({
        service_id: service.id,
        customer_name: name.trim(),
        phone_number: phone.trim(),
        email: email.trim() || null,
        booking_date: date,
        booking_time: bookingTime,
        notes: notes.trim() || null,
        status: "pending",
      }));

      // One round-trip for the whole basket.
      const { error: insertError } = await supabase.from("bookings").insert(rows);
      if (insertError) throw insertError;

      setSuccess(true);
      setSelected([]);
      setName("");
      setPhone("");
      setEmail("");
      setNotes("");
      setDate("");
      setTime("");
    } catch (err) {
      console.error("Booking failed:", err);
      setError("تعذّر إتمام الحجز. الرجاء المحاولة مرة أخرى أو التواصل معنا عبر واتساب.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="card mx-auto max-w-md p-10 text-center">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-brand-soft">
          <svg className="h-7 w-7 text-brand-strong" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-title">تم استلام طلب الحجز</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          شكراً لك. سنتواصل معك قريباً لتأكيد الموعد.
        </p>
        <Link href="/booking-status" className="btn-ghost mt-6 text-sm">
          تتبّع حالة الحجز
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <form onSubmit={handleSubmit} className="card space-y-6 p-6 sm:p-8">
        <div>
          <label htmlFor="service" className="field-label">
            اختاري الخدمة
          </label>
          <select
            id="service"
            value=""
            onChange={(e) => e.target.value && addService(e.target.value)}
            className="field"
          >
            <option value="">اختاري خدمة لإضافتها</option>
            {services
              .filter((s) => !selected.some((sel) => sel.id === s.id))
              .map((service) => (
                <option key={service.id} value={service.id}>
                  {service.title} — {service.price} د.ل
                </option>
              ))}
          </select>
        </div>

        {selected.length > 0 && (
          <div className="rounded-2xl border border-line bg-raised p-5">
            <h2 className="mb-4 text-sm font-bold">الخدمات المختارة</h2>
            <ul className="space-y-2.5">
              {selected.map((service) => (
                <li
                  key={service.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-surface p-3.5"
                >
                  <span className="min-w-0 flex-1 truncate text-sm">{service.title}</span>
                  <span className="shrink-0 text-sm font-semibold">{service.price} د.ل</span>
                  <button
                    type="button"
                    onClick={() => removeService(service.id)}
                    aria-label={`إزالة ${service.title}`}
                    className="shrink-0 text-red-500 transition-colors hover:text-red-700"
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
              <span className="text-sm font-semibold">المجموع</span>
              <span className="font-display text-2xl font-bold text-brand">{total} د.ل</span>
            </div>
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="date" className="field-label">
              <Calendar size={14} className="ml-1.5 inline" />
              التاريخ
            </label>
            <input
              type="date"
              id="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={localDate(1)}
              max={localDate(90)}
              className="field"
              required
            />
          </div>

          <div>
            <label htmlFor="time" className="field-label">
              <Clock size={14} className="ml-1.5 inline" />
              الوقت
            </label>
            <select
              id="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="field"
              required
            >
              <option value="">اختاري وقتاً</option>
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="field-label">
              <User size={14} className="ml-1.5 inline" />
              الاسم
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="field"
              required
            />
          </div>

          <div>
            <label htmlFor="phone" className="field-label">
              <Phone size={14} className="ml-1.5 inline" />
              رقم الهاتف
            </label>
            <input
              type="tel"
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="field"
              placeholder="09XXXXXXXX"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="email" className="field-label">
            <Mail size={14} className="ml-1.5 inline" />
            البريد الإلكتروني <span className="font-normal text-faint">(اختياري)</span>
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field"
          />
        </div>

        <div>
          <label htmlFor="notes" className="field-label">
            <MessageSquare size={14} className="ml-1.5 inline" />
            ملاحظات <span className="font-normal text-faint">(اختياري)</span>
          </label>
          <textarea
            id="notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="field"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
          >
            {error}
          </div>
        )}

        <button type="submit" disabled={loading || selected.length === 0} className="btn-brand w-full">
          {loading ? "جاري الحجز..." : "تأكيد الحجز"}
        </button>

        <div className="border-t border-line pt-5 text-center">
          <Link
            href="/booking-status"
            className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-brand"
          >
            <Search size={14} />
            لديك حجز سابق؟ تتبّعي حالته
          </Link>
        </div>
      </form>
    </div>
  );
}
