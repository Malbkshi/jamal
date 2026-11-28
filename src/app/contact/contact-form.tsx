'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import { site } from '@/lib/site';

export default function ContactForm() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = `مرحباً، أنا ${name.trim()}.\n${message.trim()}`;
    window.open(`${site.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-5">
      <div>
        <label htmlFor="cname" className="field-label">الاسم</label>
        <input id="cname" className="field" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div>
        <label htmlFor="cmsg" className="field-label">رسالتك</label>
        <textarea id="cmsg" rows={5} className="field" value={message} onChange={(e) => setMessage(e.target.value)} required />
      </div>
      <button className="btn-primary"><Send className="h-4 w-4" /> إرسال عبر واتساب</button>
    </form>
  );
}
