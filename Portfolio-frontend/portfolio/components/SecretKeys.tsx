'use client';

import { useEffect, useRef, useState } from 'react';

// Easter egg on the home page: type a secret word anywhere (not in a form
// field) and a short note shows for a few seconds. There's no hint on the site.
const SECRETS: Record<string, string> = {
  ynwa: 'YNWA. Back to the code.',
  salah: 'Mohamed Salah, number 11. Still my favourite player.',
};
const MAX_LEN = Math.max(...Object.keys(SECRETS).map((word) => word.length));
const SHOW_MS = 4000;

function isTypingField(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT'
  );
}

export default function SecretKeys() {
  const [message, setMessage] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const buffer = useRef('');
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey || isTypingField(e.target)) return;
      if (e.key.length !== 1 || !/[a-z]/i.test(e.key)) return;

      buffer.current = (buffer.current + e.key.toLowerCase()).slice(-MAX_LEN);
      const hit = Object.keys(SECRETS).find((word) => buffer.current.endsWith(word));
      if (!hit) return;

      buffer.current = '';
      setMessage(SECRETS[hit]);
      setVisible(true);
      clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(() => setVisible(false), SHOW_MS);
    }

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      clearTimeout(hideTimer.current);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed bottom-6 left-6 z-50 max-w-[calc(100vw-3rem)] border-l-2 border-accent bg-ink px-4 py-3 font-mono text-sm text-paper shadow-lg transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {visible ? message : ''}
    </div>
  );
}
