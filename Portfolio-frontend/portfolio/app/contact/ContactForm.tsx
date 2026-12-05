'use client';

import { useState } from 'react';

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'error'; message: string };

const fieldClass =
  'mt-2 block w-full rounded-sm border border-line bg-ink px-4 py-3 text-paper placeholder:text-muted/70 focus:border-accent focus:outline-none';

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  const update = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus({ kind: 'error', message: 'Fill in your name, email and message, then send again.' });
      return;
    }
    setStatus({ kind: 'sending' });
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY,
          subject: `Portfolio message from ${form.name}`,
          ...form,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus({ kind: 'sent' });
      setForm({ name: '', email: '', message: '' });
    } catch {
      setStatus({
        kind: 'error',
        message: 'Message not sent. Check your connection and try again, or email me directly.',
      });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-6" noValidate>
      <div>
        <label htmlFor="name" className="font-semibold">
          Name
        </label>
        <input id="name" name="name" type="text" autoComplete="name" required value={form.name} onChange={update} className={fieldClass} />
      </div>
      <div>
        <label htmlFor="email" className="font-semibold">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required value={form.email} onChange={update} className={fieldClass} />
      </div>
      <div>
        <label htmlFor="message" className="font-semibold">
          Message
        </label>
        <textarea id="message" name="message" rows={6} required value={form.message} onChange={update} className={fieldClass} />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status.kind === 'sending'}
          className="rounded-sm bg-accent px-6 py-3 font-semibold text-ink hover:bg-paper disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status.kind === 'sending' ? 'Sending…' : 'Send message'}
        </button>
        <p role="status" aria-live="polite" className="text-sm">
          {status.kind === 'sent' && <span className="text-paper">Message sent. I&apos;ll reply by email.</span>}
          {status.kind === 'error' && <span className="text-accent">{status.message}</span>}
        </p>
      </div>
    </form>
  );
}
