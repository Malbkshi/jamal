"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronLeft, Quote } from "lucide-react";

type Testimonial = {
  id: number;
  name: string;
  role: string;
  quote: string;
};

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "مريم أحمد",
    role: "جلسات تنظيف عميق",
    quote:
      "تجربتي في مركز منال الجمال كانت ممتازة. الشرح قبل الجلسة كان واضحاً، والنتيجة ظهرت تدريجياً كما وُصفت لي تماماً دون مبالغة في الوعود.",
  },
  {
    id: 2,
    name: "نور الشمري",
    role: "إزالة الشعر بالليزر",
    quote:
      "أكثر ما أعجبني الالتزام بالمواعيد ومتابعة الحالة بين الجلسات. شرحوا لي أن النتيجة تحتاج وقتاً، وهذا ما حدث فعلاً.",
  },
  {
    id: 3,
    name: "سارة العلي",
    role: "جلسات Esthemax",
    quote:
      "بشرتي حساسة وكنت أتردد كثيراً. بدأنا بجلسة تقييم وحدّدنا المناسب لي خطوة بخطوة، ولم أواجه أي تهيّج بعد الجلسات.",
  },
];

export default function Testimonials() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  const paginate = (delta: number) => {
    setDirection(delta);
    setIndex((prev) => (prev + delta + testimonials.length) % testimonials.length);
  };

  const active = testimonials[index];

  return (
    <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-end">
      <div className="card grain relative overflow-hidden p-8 sm:p-12">
        <Quote className="mb-6 text-brand" size={32} aria-hidden />
        <AnimatePresence mode="wait" custom={direction}>
          <motion.blockquote
            key={active.id}
            initial={{ opacity: 0, x: direction >= 0 ? 24 : -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction >= 0 ? -24 : 24 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="text-title font-medium leading-relaxed">{active.quote}</p>
            <footer className="mt-7 flex items-center gap-3">
              <span
                aria-hidden
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-soft font-display font-bold text-brand-strong"
              >
                {active.name.charAt(0)}
              </span>
              <div>
                <cite className="block font-semibold not-italic">{active.name}</cite>
                <span className="text-xs text-faint">{active.role}</span>
              </div>
            </footer>
          </motion.blockquote>
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => paginate(-1)}
          aria-label="الرأي السابق"
          className="grid h-11 w-11 place-items-center rounded-full border border-line text-muted transition-colors hover:border-ink hover:text-ink"
        >
          <ChevronRight size={18} />
        </button>
        <button
          type="button"
          onClick={() => paginate(1)}
          aria-label="الرأي التالي"
          className="grid h-11 w-11 place-items-center rounded-full border border-line text-muted transition-colors hover:border-ink hover:text-ink"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="mr-2 text-sm text-faint" aria-live="polite">
          {index + 1} / {testimonials.length}
        </span>
      </div>
    </div>
  );
}
