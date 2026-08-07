"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { FaFacebook, FaWhatsapp, FaXTwitter } from "react-icons/fa6";

export default function ShareRow({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable (insecure context) — the share links still work.
    }
  };

  const links = [
    {
      label: "مشاركة على واتساب",
      href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
      icon: <FaWhatsapp size={16} />,
    },
    {
      label: "مشاركة على فيسبوك",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      icon: <FaFacebook size={16} />,
    },
    {
      label: "مشاركة على X",
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      icon: <FaXTwitter size={16} />,
    },
  ];

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm font-semibold">شاركي المقال</span>
      <div className="flex gap-2">
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={link.label}
            className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition-colors duration-300 hover:border-brand hover:text-brand"
          >
            {link.icon}
          </a>
        ))}
        <button
          type="button"
          onClick={copy}
          aria-label="نسخ رابط المقال"
          className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition-colors duration-300 hover:border-brand hover:text-brand"
        >
          {copied ? <Check size={16} className="text-brand" /> : <Link2 size={16} />}
        </button>
      </div>
      {copied && <span className="text-xs text-brand">تم نسخ الرابط</span>}
    </div>
  );
}
