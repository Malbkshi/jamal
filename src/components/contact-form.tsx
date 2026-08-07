"use client";

import { useState } from "react";
import { Send } from "lucide-react";

const WHATSAPP_NUMBER = "218924275555";

/**
 * The previous form had no submit handler at all — it reloaded the page and
 * dropped the message. It now composes a prefilled WhatsApp message, which
 * needs no backend and reaches the centre immediately.
 */
export default function ContactForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("استفسار عام");
  const [message, setMessage] = useState("");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const lines = [
      `الاسم: ${name.trim()}`,
      phone.trim() ? `رقم الهاتف: ${phone.trim()}` : null,
      `الموضوع: ${subject}`,
      "",
      message.trim(),
    ].filter(Boolean);

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="contact-name" className="field-label">
          الاسم
        </label>
        <input
          id="contact-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="field"
          placeholder="أدخلي اسمك الكامل"
          required
        />
      </div>

      <div>
        <label htmlFor="contact-phone" className="field-label">
          رقم الهاتف <span className="font-normal text-faint">(اختياري)</span>
        </label>
        <input
          id="contact-phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="field"
          placeholder="09XXXXXXXX"
        />
      </div>

      <div>
        <label htmlFor="contact-subject" className="field-label">
          الموضوع
        </label>
        <select
          id="contact-subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="field"
        >
          <option>استفسار عام</option>
          <option>حجز موعد</option>
          <option>استفسار عن خدمة</option>
          <option>الأسعار والعروض</option>
          <option>ملاحظة أو شكوى</option>
        </select>
      </div>

      <div>
        <label htmlFor="contact-message" className="field-label">
          الرسالة
        </label>
        <textarea
          id="contact-message"
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="field"
          placeholder="اكتبي رسالتك هنا..."
          required
        />
      </div>

      <button type="submit" className="btn-brand w-full">
        <Send size={16} />
        إرسال عبر واتساب
      </button>

      <p className="text-center text-xs text-faint">
        سيفتح تطبيق واتساب برسالتك جاهزة للإرسال.
      </p>
    </form>
  );
}
