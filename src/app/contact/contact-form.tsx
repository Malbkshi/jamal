'use client';

import { useState } from 'react';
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
    <form onSubmit={submit} className="mt-10 space-y-6">
      <div>
        <label htmlFor="cname" className="field-label">الاسم</label>
        <input id="cname" className="field" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div>
        <label htmlFor="cmsg" className="field-label">رسالتك</label>
        <textarea id="cmsg" rows={5} className="field" value={message} onChange={(e) => setMessage(e.target.value)} required />
      </div>
      <button type="submit" className="btn-primary">إرسال عبر واتساب</button>
    </form>
  );
}
