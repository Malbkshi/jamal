"use client";

import { useEffect, useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { ArrowUp } from "lucide-react";

export default function FloatingContact() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 900);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed bottom-5 left-5 z-40 flex flex-col items-center gap-3 print:hidden">
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="العودة إلى الأعلى"
          className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-ink shadow-soft transition-transform duration-300 hover:-translate-y-0.5"
        >
          <ArrowUp size={18} />
        </button>
      )}
      <a
        href="https://wa.me/218924275555"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="تواصلي معنا على واتساب"
        className="grid h-13 w-13 place-items-center rounded-full bg-[#25D366] p-3.5 text-white shadow-lift transition-transform duration-300 hover:-translate-y-0.5"
      >
        <FaWhatsapp size={24} />
      </a>
    </div>
  );
}
